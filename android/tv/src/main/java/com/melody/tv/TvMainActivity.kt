package com.melody.tv

import android.content.ComponentName
import android.content.Context
import android.os.Bundle
import android.view.KeyEvent
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.*
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.ListenableFuture
import com.google.common.util.concurrent.MoreExecutors
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.melody.tv.data.TvApiClient
import com.melody.tv.data.TvSong
import com.melody.tv.player.TvPlaybackService
import com.melody.tv.player.TvPlayerManager
import com.melody.tv.ui.screens.TvHomeShell
import com.melody.tv.ui.theme.TvColorScheme
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class TvMainActivity : ComponentActivity() {

    private var controllerFuture: ListenableFuture<MediaController>? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        TvApiClient.init(applicationContext)
        TvPlayerManager.refreshFavourites()

        setContent {
            MaterialTheme(colorScheme = TvColorScheme) {
                MelodyTvApp()
            }
        }
    }

    override fun onStart() {
        super.onStart()
        try {
            val token = SessionToken(this, ComponentName(this, TvPlaybackService::class.java))
            val future = MediaController.Builder(this, token).buildAsync()
            future.addListener({ try { future.get() } catch (_: Exception) {} }, MoreExecutors.directExecutor())
            controllerFuture = future
        } catch (_: Exception) {}
    }

    override fun onStop() {
        controllerFuture?.let { MediaController.releaseFuture(it) }
        controllerFuture = null
        super.onStop()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        return when (keyCode) {
            KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE -> { TvPlayerManager.togglePlay(); true }
            KeyEvent.KEYCODE_MEDIA_PLAY -> { if (!TvPlayerManager.isPlaying.value) TvPlayerManager.togglePlay(); true }
            KeyEvent.KEYCODE_MEDIA_PAUSE -> { if (TvPlayerManager.isPlaying.value) TvPlayerManager.togglePlay(); true }
            KeyEvent.KEYCODE_MEDIA_NEXT -> { TvPlayerManager.next(); true }
            KeyEvent.KEYCODE_MEDIA_PREVIOUS -> { TvPlayerManager.prev(); true }
            KeyEvent.KEYCODE_MEDIA_FAST_FORWARD -> {
                val cur = TvPlayerManager.progressMs.value
                val dur = TvPlayerManager.durationMs.value
                TvPlayerManager.seekTo((cur + 10_000L).coerceAtMost(dur))
                true
            }
            KeyEvent.KEYCODE_MEDIA_REWIND -> {
                val cur = TvPlayerManager.progressMs.value
                TvPlayerManager.seekTo((cur - 10_000L).coerceAtLeast(0L))
                true
            }
            else -> super.onKeyDown(keyCode, event)
        }
    }
}

@Composable
private fun MelodyTvApp() {
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    var songs by remember { mutableStateOf<List<TvSong>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    fun loadCatalog() {
        scope.launch {
            isLoading = true
            errorMessage = null
            val prefs = context.getSharedPreferences("melody_tv_catalog", Context.MODE_PRIVATE)
            val cachedJson = prefs.getString("songs_json", null)
            if (!cachedJson.isNullOrBlank() && songs.isEmpty()) {
                try {
                    val type = object : TypeToken<List<TvSong>>() {}.type
                    val cached: List<TvSong> = Gson().fromJson(cachedJson, type)
                    if (cached.isNotEmpty()) songs = cached
                } catch (_: Exception) {}
            }

            try {
                val first = withContext(Dispatchers.IO) { TvApiClient.getSongsResilient(100, 0) }
                if (first != null && first.success && first.data.isNotEmpty()) {
                    val seen = mutableSetOf<Long>()
                    val all = mutableListOf<TvSong>()
                    first.data.forEach { if (seen.add(it.id)) all.add(it) }
                    if (songs.size < all.size) songs = all.toList()
                    isLoading = false

                    val target = first.total.coerceAtLeast(all.size).coerceAtMost(2000)
                    val offsets = (100 until target step 100).toList()
                    if (offsets.isNotEmpty()) {
                        val pages = offsets.map { off ->
                            async(Dispatchers.IO) { TvApiClient.getSongsResilient(100, off) }
                        }.awaitAll()
                        pages.forEach { page ->
                            page?.data?.forEach { if (seen.add(it.id)) all.add(it) }
                        }
                    }
                    songs = all
                    try { prefs.edit().putString("songs_json", Gson().toJson(all)).apply() } catch (_: Exception) {}
                } else if (songs.isEmpty()) {
                    errorMessage = "Could not connect to Melody Cloud. Press Refresh."
                }
            } catch (e: Exception) {
                if (songs.isEmpty()) errorMessage = "Network error (${e.javaClass.simpleName}). Press Refresh."
            } finally {
                isLoading = false
            }
        }
    }

    LaunchedEffect(Unit) { loadCatalog() }

    TvHomeShell(
        songs = songs,
        isLoading = isLoading,
        errorMessage = errorMessage,
        onRefresh = { loadCatalog() }
    )
}
