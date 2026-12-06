package com.melody.tv.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.QueueMusic
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.melody.tv.data.*
import com.melody.tv.player.TvPlayerManager
import com.melody.tv.player.TvRepeatState
import com.melody.tv.ui.components.TvFocusableCircleButton
import com.melody.tv.ui.components.TvFocusablePill
import com.melody.tv.ui.components.TvFocusableSurface
import com.melody.tv.ui.theme.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

private fun formatTvTime(ms: Long): String {
    val sec = (ms / 1000L).coerceAtLeast(0L)
    return String.format("%d:%02d", sec / 60L, sec % 60L)
}

@Composable
fun TvCinemaPlayerScreen(
    onBack: () -> Unit
) {
    BackHandler { onBack() }

    val song by TvPlayerManager.currentSong.collectAsState()
    val isPlaying by TvPlayerManager.isPlaying.collectAsState()
    val isBuffering by TvPlayerManager.isBuffering.collectAsState()
    val progressMs by TvPlayerManager.progressMs.collectAsState()
    val durationMs by TvPlayerManager.durationMs.collectAsState()
    val isShuffle by TvPlayerManager.isShuffle.collectAsState()
    val repeatState by TvPlayerManager.repeatState.collectAsState()
    val likedIds by TvPlayerManager.likedSongIds.collectAsState()
    val queue by TvPlayerManager.queue.collectAsState()
    val playbackError by TvPlayerManager.playbackError.collectAsState()

    val current = song ?: return
    val isLiked = likedIds.contains(current.id)
    var showQueuePane by remember { mutableStateOf(false) }

    // Live Synced Lyrics
    var syncedLines by remember(current.id) { mutableStateOf<List<TvLyricLine>>(emptyList()) }
    var plainLines by remember(current.id) { mutableStateOf<List<String>>(emptyList()) }
    var isInstrumental by remember(current.id) { mutableStateOf(false) }
    var loadingLyrics by remember(current.id) { mutableStateOf(true) }

    LaunchedEffect(current.id) {
        loadingLyrics = true
        syncedLines = emptyList()
        plainLines = emptyList()
        isInstrumental = false
        val res = withContext(Dispatchers.IO) {
            TvApiClient.getLyricsResilient(current.title, current.artist, current.durationSeconds)
        }
        if (res != null && (res.found || !res.syncedLyrics.isNullOrBlank() || !res.plainLyrics.isNullOrBlank())) {
            isInstrumental = res.instrumental
            syncedLines = parseTvLrc(res.syncedLyrics)
            if (!res.plainLyrics.isNullOrBlank()) {
                plainLines = res.plainLyrics.split(Regex("\\r?\\n")).map { it.trim() }.filter { it.isNotEmpty() }
            }
        }
        loadingLyrics = false
    }

    val activeLyricIdx = remember(syncedLines, progressMs) { findTvActiveLyricIndex(syncedLines, progressMs) }
    val lyricsListState = rememberLazyListState()
    LaunchedEffect(activeLyricIdx, showQueuePane) {
        if (!showQueuePane && activeLyricIdx >= 0 && syncedLines.isNotEmpty()) {
            try {
                lyricsListState.animateScrollToItem((activeLyricIdx - 2).coerceAtLeast(0))
            } catch (_: Exception) {}
        }
    }

    val artScale by animateFloatAsState(
        targetValue = if (isPlaying) 1f else 0.94f,
        animationSpec = spring(dampingRatio = 0.8f, stiffness = Spring.StiffnessLow),
        label = "tv_art_scale"
    )
    val progress = if (durationMs > 0L) (progressMs.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f) else 0f

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(TvBg)
    ) {
        // Cinema blurred full-screen album art atmosphere
        AsyncImage(
            model = current.getFullCoverUrl(),
            contentDescription = null,
            modifier = Modifier
                .fillMaxSize()
                .scale(1.3f)
                .blur(60.dp)
                .alpha(0.45f),
            contentScale = ContentScale.Crop
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.horizontalGradient(
                        colors = listOf(Color(0xD60B0B0F), Color(0xBB0B0B0F), Color(0xE80B0B0F))
                    )
                )
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 44.dp, vertical = 28.dp)
        ) {
            // Top Living-Room Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    TvFocusableCircleButton(
                        icon = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        onClick = onBack,
                        size = 46.dp,
                        iconSize = 22.dp
                    )
                    Column {
                        Text(
                            text = "MELODY TV STUDIO",
                            color = TvPurpleLight,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.6.sp
                        )
                        Text(
                            text = "Now Playing · 320 kbps",
                            color = Color.White,
                            fontSize = 16.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    TvFocusablePill(
                        label = "Live Lyrics",
                        selected = !showQueuePane,
                        onClick = { showQueuePane = false },
                        leadingIcon = Icons.Default.Lyrics
                    )
                    TvFocusablePill(
                        label = "Up Next (${queue.size})",
                        selected = showQueuePane,
                        onClick = { showQueuePane = true },
                        leadingIcon = Icons.AutoMirrored.Filled.QueueMusic
                    )
                }
            }

            Spacer(modifier = Modifier.height(22.dp))

            // Split Living-Room Stage: Left (Circular Art + Controls) | Right (Big-Screen Live Lyrics / Queue)
            Row(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(42.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                // LEFT PANE: Artwork, Title, Scrubber & D-Pad Transport
                Column(
                    modifier = Modifier.weight(0.46f),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    AsyncImage(
                        model = current.getFullCoverUrl(),
                        contentDescription = current.title,
                        modifier = Modifier
                            .size(230.dp)
                            .scale(artScale)
                            .shadow(36.dp, CircleShape, ambientColor = TvPurple, spotColor = TvPurple)
                            .clip(CircleShape)
                            .border(2.5.dp, TvPurple.copy(alpha = 0.65f), CircleShape),
                        contentScale = ContentScale.Crop
                    )

                    Spacer(modifier = Modifier.height(22.dp))

                    Text(
                        text = current.title,
                        color = Color.White,
                        fontSize = 26.sp,
                        fontWeight = FontWeight.Bold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = current.artist,
                        color = TvTextSecondary,
                        fontSize = 16.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )

                    if (playbackError != null) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = playbackError!!,
                            color = Color(0xFFFCA5A5),
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    // Purple Progress Bar
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(6.dp)
                            .clip(RoundedCornerShape(99.dp))
                            .background(Color(0x2EFFFFFF))
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(progress)
                                .fillMaxHeight()
                                .clip(RoundedCornerShape(99.dp))
                                .background(
                                    Brush.horizontalGradient(listOf(TvPurpleDeep, TvPurple, TvPurpleLight))
                                )
                        )
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(formatTvTime(progressMs), color = TvTextSecondary, fontSize = 12.sp)
                        Text(
                            "-${formatTvTime((durationMs - progressMs).coerceAtLeast(0L))}",
                            color = TvTextSecondary,
                            fontSize = 12.sp
                        )
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    // D-Pad Transport Row
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        TvFocusableCircleButton(
                            icon = Icons.Default.Shuffle,
                            contentDescription = "Shuffle",
                            onClick = { TvPlayerManager.toggleShuffle() },
                            size = 46.dp,
                            iconSize = 20.dp,
                            isActive = isShuffle
                        )
                        TvFocusableCircleButton(
                            icon = Icons.Default.SkipPrevious,
                            contentDescription = "Previous",
                            onClick = { TvPlayerManager.prev() },
                            size = 52.dp,
                            iconSize = 26.dp
                        )
                        Box(contentAlignment = Alignment.Center) {
                            TvFocusableCircleButton(
                                icon = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                contentDescription = if (isPlaying) "Pause" else "Play",
                                onClick = { TvPlayerManager.togglePlay() },
                                size = 68.dp,
                                iconSize = 34.dp,
                                isPrimary = true
                            )
                            if (isBuffering) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(72.dp),
                                    color = Color.White,
                                    strokeWidth = 2.5.dp
                                )
                            }
                        }
                        TvFocusableCircleButton(
                            icon = Icons.Default.SkipNext,
                            contentDescription = "Next",
                            onClick = { TvPlayerManager.next() },
                            size = 52.dp,
                            iconSize = 26.dp
                        )
                        TvFocusableCircleButton(
                            icon = if (repeatState == TvRepeatState.ONE) Icons.Default.RepeatOne else Icons.Default.Repeat,
                            contentDescription = "Repeat",
                            onClick = { TvPlayerManager.cycleRepeat() },
                            size = 46.dp,
                            iconSize = 20.dp,
                            isActive = repeatState != TvRepeatState.OFF
                        )
                        TvFocusableCircleButton(
                            icon = if (isLiked) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                            contentDescription = "Like",
                            onClick = { TvPlayerManager.toggleLike(current) },
                            size = 46.dp,
                            iconSize = 20.dp,
                            isActive = isLiked
                        )
                    }
                }

                // RIGHT PANE: Giant Living-Room Synced Lyrics OR Interactive Queue
                Box(
                    modifier = Modifier
                        .weight(0.54f)
                        .fillMaxHeight()
                        .clip(RoundedCornerShape(28.dp))
                        .background(Color(0x6614141D))
                        .border(1.dp, TvGlassBorder, RoundedCornerShape(28.dp))
                        .padding(horizontal = 28.dp, vertical = 22.dp)
                ) {
                    if (!showQueuePane) {
                        when {
                            loadingLyrics -> {
                                Column(
                                    modifier = Modifier.align(Alignment.Center),
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    CircularProgressIndicator(color = TvPurple)
                                    Text("Loading synced lyrics...", color = TvTextSecondary, fontSize = 15.sp)
                                }
                            }
                            isInstrumental -> {
                                Text(
                                    text = "Instrumental Studio Recording",
                                    color = TvTextSecondary,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.align(Alignment.Center)
                                )
                            }
                            syncedLines.isNotEmpty() -> {
                                LazyColumn(
                                    state = lyricsListState,
                                    modifier = Modifier.fillMaxSize(),
                                    contentPadding = PaddingValues(vertical = 36.dp),
                                    verticalArrangement = Arrangement.spacedBy(18.dp)
                                ) {
                                    itemsIndexed(syncedLines) { idx, line ->
                                        val isNow = idx == activeLyricIdx
                                        val isPast = idx < activeLyricIdx
                                        Text(
                                            text = line.text,
                                            fontSize = if (isNow) 26.sp else 19.sp,
                                            fontWeight = if (isNow) FontWeight.ExtraBold else FontWeight.Medium,
                                            color = when {
                                                isNow -> Color.White
                                                isPast -> Color(0x52FFFFFF)
                                                else -> Color(0x88FFFFFF)
                                            },
                                            lineHeight = 34.sp
                                        )
                                    }
                                }
                            }
                            plainLines.isNotEmpty() -> {
                                LazyColumn(
                                    modifier = Modifier.fillMaxSize(),
                                    contentPadding = PaddingValues(vertical = 12.dp),
                                    verticalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    itemsIndexed(plainLines) { _, line ->
                                        Text(line, fontSize = 18.sp, color = Color(0xCCFFFFFF), lineHeight = 26.sp)
                                    }
                                }
                            }
                            else -> {
                                Column(
                                    modifier = Modifier.align(Alignment.Center),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Icon(Icons.Default.MusicNote, contentDescription = null, tint = TvPurpleLight, modifier = Modifier.size(44.dp))
                                    Spacer(modifier = Modifier.height(10.dp))
                                    Text("Enjoying ${current.title}", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                    Text("320 kbps Living-Room Studio Stream", color = TvTextSecondary, fontSize = 14.sp)
                                }
                            }
                        }
                    } else {
                        val curIdx = queue.indexOfFirst { it.id == current.id }
                        val upcoming = if (curIdx >= 0 && curIdx + 1 < queue.size) {
                            queue.subList(curIdx + 1, queue.size)
                        } else emptyList()

                        Column(modifier = Modifier.fillMaxSize()) {
                            Text(
                                text = "UP NEXT IN QUEUE",
                                color = TvPurpleLight,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.2.sp
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            if (upcoming.isEmpty()) {
                                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                                    Text("End of queue", color = TvTextSecondary, fontSize = 15.sp)
                                }
                            } else {
                                LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    itemsIndexed(upcoming.take(40)) { _, qSong ->
                                        TvFocusableSurface(
                                            onClick = { TvPlayerManager.playSong(qSong, queue) },
                                            shape = RoundedCornerShape(16.dp),
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Row(
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .padding(12.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                AsyncImage(
                                                    model = qSong.getFullCoverUrl(),
                                                    contentDescription = qSong.title,
                                                    modifier = Modifier
                                                        .size(46.dp)
                                                        .clip(RoundedCornerShape(10.dp)),
                                                    contentScale = ContentScale.Crop
                                                )
                                                Spacer(modifier = Modifier.width(12.dp))
                                                Column(modifier = Modifier.weight(1f)) {
                                                    Text(qSong.title, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                                    Text(qSong.artist, color = TvTextSecondary, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                                }
                                                Text(qSong.getFormattedDuration(), color = TvTextMuted, fontSize = 12.sp)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
