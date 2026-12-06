package com.melody.tv.player

import android.content.Intent
import android.net.Uri
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import com.melody.tv.MelodyTvApplication
import com.melody.tv.data.TvApiClient
import com.melody.tv.data.TvSong
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.Collections

enum class TvRepeatState { OFF, ALL, ONE }

object TvPlayerManager {
    private var service: TvPlaybackService? = null
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var progressJob: Job? = null
    private var playJob: Job? = null

    private var pendingSong: TvSong? = null
    private var pendingQueue: List<TvSong> = emptyList()
    private var retryCount = 0
    private var lastKnownPosMs = 0L
    private var originalQueue: List<TvSong> = emptyList()

    private val _currentSong = MutableStateFlow<TvSong?>(null)
    val currentSong: StateFlow<TvSong?> = _currentSong.asStateFlow()

    private val _isPlaying = MutableStateFlow(false)
    val isPlaying: StateFlow<Boolean> = _isPlaying.asStateFlow()

    private val _isBuffering = MutableStateFlow(false)
    val isBuffering: StateFlow<Boolean> = _isBuffering.asStateFlow()

    private val _playbackError = MutableStateFlow<String?>(null)
    val playbackError: StateFlow<String?> = _playbackError.asStateFlow()

    private val _progressMs = MutableStateFlow(0L)
    val progressMs: StateFlow<Long> = _progressMs.asStateFlow()

    private val _durationMs = MutableStateFlow(0L)
    val durationMs: StateFlow<Long> = _durationMs.asStateFlow()

    private val _queue = MutableStateFlow<List<TvSong>>(emptyList())
    val queue: StateFlow<List<TvSong>> = _queue.asStateFlow()

    private val _isShuffle = MutableStateFlow(false)
    val isShuffle: StateFlow<Boolean> = _isShuffle.asStateFlow()

    private val _repeatState = MutableStateFlow(TvRepeatState.OFF)
    val repeatState: StateFlow<TvRepeatState> = _repeatState.asStateFlow()

    private val _likedSongIds = MutableStateFlow<Set<Long>>(emptySet())
    val likedSongIds: StateFlow<Set<Long>> = _likedSongIds.asStateFlow()

    fun bindService(playbackService: TvPlaybackService) {
        service = playbackService
        applyRepeat(playbackService.player)

        playbackService.player.addListener(object : Player.Listener {
            override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) {
                val mediaId = mediaItem?.mediaId?.toLongOrNull()
                val prevSong = _currentSong.value
                val prevDur = _durationMs.value

                // Mid-song premature EOF anti-skip guard
                if (
                    reason == Player.MEDIA_ITEM_TRANSITION_REASON_AUTO &&
                    prevSong != null && mediaId != null && mediaId != prevSong.id &&
                    prevDur > 20_000L && lastKnownPosMs in 2_000L..(prevDur - 8_000L) &&
                    retryCount < 3
                ) {
                    retryCount++
                    val resumeAt = lastKnownPosMs
                    _isBuffering.value = true
                    scope.launch { startPlayback(prevSong, useAltEdge = false, resumePosMs = resumeAt, cacheBust = true) }
                    return
                }

                if (mediaId != null) {
                    val matched = _queue.value.find { it.id == mediaId } ?: originalQueue.find { it.id == mediaId }
                    if (matched != null && _currentSong.value?.id != matched.id) {
                        _currentSong.value = matched
                        _durationMs.value = (matched.durationSeconds * 1000L).coerceAtLeast(0L)
                        _progressMs.value = 0L
                        lastKnownPosMs = 0L
                        retryCount = 0
                        _playbackError.value = null
                        sideEffects(matched)
                    }
                }
            }

            override fun onIsPlayingChanged(playing: Boolean) {
                _isPlaying.value = playing
                if (playing) {
                    _isBuffering.value = false
                    _playbackError.value = null
                    retryCount = 0
                    startProgressTracker()
                } else {
                    stopProgressTracker()
                }
            }

            override fun onPlaybackStateChanged(state: Int) {
                when (state) {
                    Player.STATE_BUFFERING -> _isBuffering.value = true
                    Player.STATE_READY -> {
                        _isBuffering.value = false
                        _playbackError.value = null
                        val d = playbackService.player.duration
                        if (d > 0L) _durationMs.value = d
                    }
                    Player.STATE_ENDED -> {
                        _isBuffering.value = false
                        if (_repeatState.value == TvRepeatState.OFF) _isPlaying.value = false
                    }
                    Player.STATE_IDLE -> _isBuffering.value = false
                }
            }

            override fun onPlayerError(error: PlaybackException) {
                _isPlaying.value = false
                _isBuffering.value = false
                val cur = _currentSong.value
                val pos = playbackService.player.currentPosition.coerceAtLeast(0L)
                val resumeAt = if (pos > 1000L) pos else lastKnownPosMs
                if (cur != null && retryCount < 3) {
                    val attempt = ++retryCount
                    _isBuffering.value = true
                    scope.launch {
                        delay(if (attempt == 1) 400L else 900L)
                        if (_currentSong.value?.id == cur.id) {
                            startPlayback(cur, useAltEdge = (attempt == 2), resumePosMs = resumeAt, cacheBust = true)
                        }
                    }
                    return
                }
                _playbackError.value = "Connection interrupted on ${cur?.title ?: "track"}. Press OK to retry."
            }
        })

        refreshFavourites()
        val pSong = pendingSong
        val pQueue = pendingQueue
        if (pSong != null) {
            pendingSong = null
            pendingQueue = emptyList()
            playSong(pSong, pQueue)
        }
    }

    fun unbindService() {
        stopProgressTracker()
        playJob?.cancel()
        service = null
    }

    private fun applyRepeat(player: Player?) {
        player ?: return
        player.repeatMode = when (_repeatState.value) {
            TvRepeatState.OFF -> Player.REPEAT_MODE_OFF
            TvRepeatState.ALL -> Player.REPEAT_MODE_ALL
            TvRepeatState.ONE -> Player.REPEAT_MODE_ONE
        }
    }

    private fun buildItem(song: TvSong, useAltEdge: Boolean, cacheBust: Boolean = false): MediaItem {
        val base = if (useAltEdge) {
            if (TvApiClient.baseUrl == TvApiClient.PRIMARY_BASE_URL) TvApiClient.FALLBACK_BASE_URL else TvApiClient.PRIMARY_BASE_URL
        } else {
            TvApiClient.baseUrl
        }.trimEnd('/')
        val suffix = if (cacheBust) "?r=${System.currentTimeMillis()}" else ""
        val meta = MediaMetadata.Builder()
            .setTitle(song.title)
            .setArtist(song.artist)
            .setAlbumTitle(song.album ?: "Melody TV")
            .setArtworkUri(Uri.parse(song.getFullCoverUrl()))
            .build()
        return MediaItem.Builder()
            .setMediaId(song.id.toString())
            .setUri(Uri.parse("$base/api/stream/${song.id}$suffix"))
            .setMediaMetadata(meta)
            .build()
    }

    private fun sideEffects(song: TvSong) {
        val q = _queue.value
        val idx = q.indexOfFirst { it.id == song.id }
        if (idx != -1 && idx + 1 < q.size) {
            val next = q[idx + 1]
            scope.launch(Dispatchers.IO) { try { TvApiClient.service.prewarmStream(next.id) } catch (_: Exception) {} }
        }
        scope.launch(Dispatchers.IO) { try { TvApiClient.service.recordPlayed(song.id) } catch (_: Exception) {} }
    }

    fun refreshFavourites() {
        scope.launch {
            try {
                val res = TvApiClient.service.getFavourites()
                if (res.success) _likedSongIds.value = res.data.map { it.id }.toSet()
            } catch (_: Exception) {}
        }
    }

    fun toggleLike(song: TvSong) {
        val liked = _likedSongIds.value.contains(song.id)
        _likedSongIds.value = if (liked) _likedSongIds.value - song.id else _likedSongIds.value + song.id
        scope.launch(Dispatchers.IO) {
            try {
                if (liked) TvApiClient.service.removeFavourite(song.id)
                else TvApiClient.service.addFavourite(song.id)
            } catch (_: Exception) {}
        }
    }

    fun toggleShuffle() {
        val nextShuffle = !_isShuffle.value
        _isShuffle.value = nextShuffle
        val cur = _currentSong.value
        if (nextShuffle) {
            val list = originalQueue.toMutableList()
            if (cur != null) list.remove(cur)
            Collections.shuffle(list)
            _queue.value = if (cur != null) listOf(cur) + list else list
        } else {
            _queue.value = originalQueue
        }

        val player = service?.player ?: return
        if (cur != null) {
            val q = _queue.value
            val idx = q.indexOfFirst { it.id == cur.id }
            if (idx != -1) {
                try {
                    val curMediaIdx = player.currentMediaItemIndex
                    if (curMediaIdx + 1 < player.mediaItemCount) {
                        player.removeMediaItems(curMediaIdx + 1, player.mediaItemCount)
                    }
                    val upcoming = q.drop(idx + 1).take(60).map { buildItem(it, false) }
                    if (upcoming.isNotEmpty()) player.addMediaItems(upcoming)
                } catch (_: Exception) {}
            }
        }
    }

    fun cycleRepeat() {
        _repeatState.value = when (_repeatState.value) {
            TvRepeatState.OFF -> TvRepeatState.ALL
            TvRepeatState.ALL -> TvRepeatState.ONE
            TvRepeatState.ONE -> TvRepeatState.OFF
        }
        applyRepeat(service?.player)
    }

    fun playSong(song: TvSong, queueList: List<TvSong> = emptyList()) {
        _currentSong.value = song
        _playbackError.value = null
        retryCount = 0
        lastKnownPosMs = 0L

        if (queueList.isNotEmpty()) {
            originalQueue = queueList
            if (_isShuffle.value) {
                val list = queueList.toMutableList()
                list.remove(song)
                Collections.shuffle(list)
                _queue.value = listOf(song) + list
            } else {
                _queue.value = queueList
            }
        } else if (_queue.value.none { it.id == song.id }) {
            val updated = listOf(song) + _queue.value
            originalQueue = updated
            _queue.value = updated
        }

        if (service == null) {
            pendingSong = song
            pendingQueue = queueList
            _isBuffering.value = true
            try {
                val ctx = MelodyTvApplication.instance
                ctx.startService(Intent(ctx, TvPlaybackService::class.java))
            } catch (_: Exception) {}
            return
        }

        startPlayback(song, useAltEdge = false, resumePosMs = 0L)
    }

    private fun startPlayback(song: TvSong, useAltEdge: Boolean, resumePosMs: Long = 0L, cacheBust: Boolean = false) {
        playJob?.cancel()
        _isBuffering.value = true
        _progressMs.value = resumePosMs
        _durationMs.value = (song.durationSeconds * 1000L).coerceAtLeast(0L)

        playJob = scope.launch {
            try {
                val fullQ = _queue.value.ifEmpty { listOf(song) }
                val targetIdx = fullQ.indexOfFirst { it.id == song.id }.coerceAtLeast(0)
                val start = (targetIdx - 15).coerceAtLeast(0)
                val end = (targetIdx + 70).coerceAtMost(fullQ.size)
                val windowed = fullQ.subList(start, end)
                val startInWin = targetIdx - start
                val items = windowed.mapIndexed { i, s ->
                    buildItem(s, useAltEdge && i == startInWin, cacheBust && i == startInWin)
                }
                service?.player?.apply {
                    applyRepeat(this)
                    setMediaItems(items, startInWin, resumePosMs)
                    prepare()
                    play()
                }
                sideEffects(song)
            } catch (_: CancellationException) {
            } catch (_: Exception) {
                _isPlaying.value = false
                _isBuffering.value = false
                _playbackError.value = "Playback error on ${song.title}"
            }
        }
    }

    fun togglePlay() {
        val cur = _currentSong.value ?: return
        val player = service?.player ?: run { playSong(cur); return }
        if (player.isPlaying) {
            player.pause()
        } else if (player.playbackState == Player.STATE_IDLE || player.playbackState == Player.STATE_ENDED || _playbackError.value != null) {
            val resumeAt = if (_playbackError.value != null && lastKnownPosMs > 1000L) lastKnownPosMs else 0L
            _playbackError.value = null
            retryCount = 0
            startPlayback(cur, false, resumeAt, true)
        } else {
            player.play()
        }
    }

    fun next() {
        val player = service?.player
        if (player != null && player.hasNextMediaItem()) {
            player.seekToNextMediaItem()
            player.play()
            return
        }
        val q = _queue.value
        val cur = _currentSong.value ?: return
        if (q.isEmpty()) return
        val idx = q.indexOfFirst { it.id == cur.id }
        if (idx != -1 && idx + 1 < q.size) playSong(q[idx + 1]) else playSong(q.first())
    }

    fun prev() {
        val player = service?.player
        if (player != null && player.currentPosition > 3000L) {
            player.seekTo(0L)
            return
        }
        if (player != null && player.hasPreviousMediaItem()) {
            player.seekToPreviousMediaItem()
            player.play()
            return
        }
        val q = _queue.value
        val cur = _currentSong.value ?: return
        if (q.isEmpty()) return
        val idx = q.indexOfFirst { it.id == cur.id }
        playSong(if (idx > 0) q[idx - 1] else q.last())
    }

    fun seekTo(ms: Long) {
        service?.player?.seekTo(ms)
        _progressMs.value = ms
        lastKnownPosMs = ms
    }

    private fun startProgressTracker() {
        stopProgressTracker()
        progressJob = scope.launch {
            while (isActive) {
                service?.player?.let {
                    val pos = it.currentPosition
                    _progressMs.value = pos
                    if (pos > 1000L) lastKnownPosMs = pos
                    if (it.duration > 0L) _durationMs.value = it.duration
                }
                delay(280)
            }
        }
    }

    private fun stopProgressTracker() {
        progressJob?.cancel()
        progressJob = null
    }
}
