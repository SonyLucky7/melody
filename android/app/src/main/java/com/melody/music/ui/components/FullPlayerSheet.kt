package com.melody.music.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.melody.music.data.api.ApiClient
import com.melody.music.data.download.MelodyDownloadManager
import com.melody.music.data.model.LyricLine
import com.melody.music.data.model.Song
import com.melody.music.data.model.findActiveLyricIndex
import com.melody.music.data.model.parseLrc
import com.melody.music.player.MelodyPlayerManager
import com.melody.music.player.RepeatState
import com.melody.music.ui.theme.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

private fun formatTime(ms: Long): String {
    val totalSeconds = (ms / 1000).coerceAtLeast(0)
    val minutes = totalSeconds / 60
    val seconds = totalSeconds % 60
    return String.format("%d:%02d", minutes, seconds)
}

private fun formatRemaining(currentMs: Long, totalMs: Long): String {
    val rem = (totalMs - currentMs).coerceAtLeast(0)
    return "-${formatTime(rem)}"
}

enum class PlayerTheme {
    COVER, VINYL, WAVEFORM
}

private enum class PlayerTab {
    QUEUE, PLAYING, LYRICS
}

@Composable
fun FullPlayerSheet(
    song: Song?,
    isPlaying: Boolean,
    progressMs: Long,
    durationMs: Long,
    onTogglePlay: () -> Unit,
    onNext: () -> Unit,
    onPrev: () -> Unit,
    onSeekTo: (Long) -> Unit,
    onDismiss: () -> Unit
) {
    if (song == null) return

    val context = LocalContext.current
    var selectedTheme by remember { mutableStateOf(PlayerTheme.COVER) }
    var activeTab by remember { mutableStateOf(PlayerTab.PLAYING) }
    var isEqualizerOpen by remember { mutableStateOf(false) }

    val likedSongIds by MelodyPlayerManager.likedSongIds.collectAsState()
    val isLiked = likedSongIds.contains(song.id)
    val eqEnabled by MelodyPlayerManager.eqEnabled.collectAsState()
    val queue by MelodyPlayerManager.queue.collectAsState()

    val downloadedSongs by MelodyDownloadManager.downloadedSongs.collectAsState()
    val downloadingIds by MelodyDownloadManager.downloadingIds.collectAsState()
    val downloadProgressMap by MelodyDownloadManager.downloadProgress.collectAsState()
    val isBuffering by MelodyPlayerManager.isBuffering.collectAsState()
    val playbackError by MelodyPlayerManager.playbackError.collectAsState()
    val isDownloaded = downloadedSongs.any { it.songId == song.id }
    val isDownloading = downloadingIds.contains(song.id)
    val downloadPct = downloadProgressMap[song.id]

    val shuffleOn by MelodyPlayerManager.isShuffle.collectAsState()
    val repeatState by MelodyPlayerManager.repeatState.collectAsState()

    // Live Synced Lyrics State
    var syncedLines by remember(song.id) { mutableStateOf<List<LyricLine>>(emptyList()) }
    var plainLines by remember(song.id) { mutableStateOf<List<String>>(emptyList()) }
    var isInstrumental by remember(song.id) { mutableStateOf(false) }
    var isLoadingLyrics by remember(song.id) { mutableStateOf(true) }

    LaunchedEffect(song.id) {
        isLoadingLyrics = true
        syncedLines = emptyList()
        plainLines = emptyList()
        isInstrumental = false
        val res = withContext(Dispatchers.IO) {
            ApiClient.getLyricsResilient(song.title, song.artist, song.durationSeconds)
        }
        if (res != null && res.found) {
            isInstrumental = res.instrumental
            val parsed = parseLrc(res.syncedLyrics)
            if (parsed.isNotEmpty()) {
                syncedLines = parsed
            }
            if (!res.plainLyrics.isNullOrBlank()) {
                plainLines = res.plainLyrics
                    .split(Regex("\\r?\\n"))
                    .map { it.trim() }
                    .filter { it.isNotEmpty() }
            }
        }
        isLoadingLyrics = false
    }

    val activeLyricIndex = remember(syncedLines, progressMs) {
        findActiveLyricIndex(syncedLines, progressMs)
    }

    val lyricsListState = rememberLazyListState()
    LaunchedEffect(activeLyricIndex, activeTab) {
        if (activeTab == PlayerTab.LYRICS && activeLyricIndex >= 0 && syncedLines.isNotEmpty()) {
            try {
                lyricsListState.animateScrollToItem((activeLyricIndex - 2).coerceAtLeast(0))
            } catch (_: Exception) {}
        }
    }

    var sliderValue by remember { mutableFloatStateOf(0f) }
    var isDraggingSlider by remember { mutableStateOf(false) }

    val currentSliderPos = if (isDraggingSlider) {
        sliderValue
    } else {
        if (durationMs > 0) (progressMs.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f) else 0f
    }

    val coverScale by animateFloatAsState(
        targetValue = if (isPlaying) 1f else 0.94f,
        animationSpec = spring(dampingRatio = 0.8f, stiffness = Spring.StiffnessLow),
        label = "cover_scale"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MelodyBg)
    ) {
        // Upper 60% Blurred Album-Art Atmospheric Wash melting smoothly into pure #0B0B0F (Exact Mockup)
        AsyncImage(
            model = song.getFullCoverUrl(),
            contentDescription = null,
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.62f)
                .scale(1.3f)
                .blur(54.dp)
                .alpha(0.55f),
            contentScale = ContentScale.Crop
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        colorStops = arrayOf(
                            0.00f to Color(0x400B0B0F),
                            0.38f to Color(0x990B0B0F),
                            0.62f to Color(0xFA0B0B0F),
                            1.00f to Color(0xFF0B0B0F)
                        )
                    )
                )
        )

        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(horizontal = 22.dp, vertical = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // 1. Top Bar: Circular Back Left + Centered Title + Circular Heart Right (Exact Mockup)
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(Color(0x38FFFFFF))
                        .border(0.75.dp, Color(0x2EFFFFFF), CircleShape)
                        .clickable { onDismiss() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = Color.White,
                        modifier = Modifier.size(20.dp)
                    )
                }

                Text(
                    text = when (activeTab) {
                        PlayerTab.PLAYING -> "Now Playing"
                        PlayerTab.QUEUE -> "Your Queue"
                        PlayerTab.LYRICS -> "Lyrics"
                    },
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = Color.White
                )

                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(Color(0x38FFFFFF))
                        .border(0.75.dp, Color(0x2EFFFFFF), CircleShape)
                        .clickable { MelodyPlayerManager.toggleLike(song) },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (isLiked) Icons.Default.Favorite else Icons.Default.FavoriteBorder,
                        contentDescription = "Like",
                        tint = if (isLiked) MelodyPrimary else Color.White,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            // 2. Main Tab Content Area
            when (activeTab) {
                PlayerTab.PLAYING -> {
                    // Subtle Visual Style & Utility Pills (Cover / Vinyl / Wave + EQ + Offline)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(Color(0x24000000))
                                .border(0.75.dp, MelodyGlassBorder, RoundedCornerShape(50))
                                .padding(3.dp),
                            horizontalArrangement = Arrangement.spacedBy(2.dp)
                        ) {
                            listOf(
                                PlayerTheme.COVER to "Circle",
                                PlayerTheme.VINYL to "Vinyl",
                                PlayerTheme.WAVEFORM to "Wave"
                            ).forEach { (theme, label) ->
                                val isSel = selectedTheme == theme
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(50))
                                        .background(if (isSel) MelodyPrimary else Color.Transparent)
                                        .clickable { selectedTheme = theme }
                                        .padding(horizontal = 12.dp, vertical = 4.dp)
                                ) {
                                    Text(
                                        text = label,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = if (isSel) MelodyOnPrimary else Color(0xCCFFFFFF)
                                    )
                                }
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(if (eqEnabled) MelodyPrimary.copy(alpha = 0.2f) else Color(0x24000000))
                                    .border(0.75.dp, if (eqEnabled) MelodyPrimary.copy(alpha = 0.5f) else MelodyGlassBorder, CircleShape)
                                    .clickable { isEqualizerOpen = true },
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    Icons.Default.Tune,
                                    contentDescription = "Equalizer",
                                    tint = if (eqEnabled) MelodyPrimary else Color.White.copy(alpha = 0.85f),
                                    modifier = Modifier.size(16.dp)
                                )
                            }

                            Box(
                                modifier = Modifier
                                    .size(34.dp)
                                    .clip(CircleShape)
                                    .background(if (isDownloaded) MelodyPrimary.copy(alpha = 0.2f) else Color(0x24000000))
                                    .border(0.75.dp, if (isDownloaded) MelodyPrimary.copy(alpha = 0.5f) else MelodyGlassBorder, CircleShape)
                                    .clickable {
                                        if (isDownloaded) {
                                            MelodyDownloadManager.removeDownload(context, song.id)
                                        } else if (!isDownloading) {
                                            MelodyDownloadManager.downloadSong(context, song)
                                        }
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                if (isDownloading) {
                                    Box(contentAlignment = Alignment.Center) {
                                        CircularProgressIndicator(
                                            modifier = Modifier.size(18.dp),
                                            color = MelodyPrimaryLight,
                                            strokeWidth = 2.dp
                                        )
                                        if (downloadPct != null) {
                                            Text(
                                                text = "$downloadPct",
                                                fontSize = 7.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = Color.White
                                            )
                                        }
                                    }
                                } else {
                                    Icon(
                                        imageVector = if (isDownloaded) Icons.Default.DownloadDone else Icons.Default.FileDownload,
                                        contentDescription = "Offline Download",
                                        tint = if (isDownloaded) MelodyPrimary else Color.White.copy(alpha = 0.85f),
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }
                        }
                    }

                    // Centerpiece Circular Album Art (Matches Reference Mockup!)
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth(),
                        contentAlignment = Alignment.Center
                    ) {
                        when (selectedTheme) {
                            PlayerTheme.COVER -> {
                                AsyncImage(
                                    model = song.getFullCoverUrl(),
                                    contentDescription = song.title,
                                    modifier = Modifier
                                        .sizeIn(maxWidth = 268.dp, maxHeight = 268.dp)
                                        .fillMaxWidth(0.72f)
                                        .aspectRatio(1f)
                                        .scale(coverScale)
                                        .shadow(
                                            elevation = 32.dp,
                                            shape = CircleShape,
                                            ambientColor = MelodyPrimary,
                                            spotColor = MelodyPrimary
                                        )
                                        .clip(CircleShape)
                                        .border(
                                            width = if (isPlaying) 2.dp else 1.5.dp,
                                            color = if (isPlaying) MelodyPrimary.copy(alpha = 0.55f) else Color(0x2EFFFFFF),
                                            shape = CircleShape
                                        ),
                                    contentScale = ContentScale.Crop
                                )
                            }
                            PlayerTheme.VINYL -> VinylTurntableView(song = song, isPlaying = isPlaying)
                            PlayerTheme.WAVEFORM -> WaveformAuraView(song = song, isPlaying = isPlaying)
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    // Centered Bold Track Title & Muted Artist (Exact Mockup)
                    Text(
                        text = song.title,
                        fontSize = 23.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Spacer(modifier = Modifier.height(3.dp))
                    Text(
                        text = song.artist,
                        fontSize = 14.sp,
                        color = MelodyTextSecondary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(14.dp))

                    // Real Live 3-Line Synced Lyrics Preview (Tap to expand full Lyrics!)
                    val previewPrev = when {
                        syncedLines.isNotEmpty() && activeLyricIndex > 0 -> syncedLines[activeLyricIndex - 1].text
                        else -> ""
                    }
                    val previewCurrent = when {
                        isLoadingLyrics -> "Fetching live lyrics..."
                        isInstrumental -> "Instrumental track"
                        syncedLines.isNotEmpty() -> syncedLines[activeLyricIndex.coerceAtLeast(0)].text
                        plainLines.isNotEmpty() -> plainLines.first()
                        else -> "Tap to view lyrics"
                    }
                    val previewNext = when {
                        syncedLines.isNotEmpty() -> syncedLines.getOrNull(activeLyricIndex + 1)?.text ?: ""
                        plainLines.size > 1 -> plainLines[1]
                        else -> ""
                    }

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .clickable { activeTab = PlayerTab.LYRICS }
                            .padding(vertical = 6.dp, horizontal = 8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = previewPrev,
                            fontSize = 13.sp,
                            color = Color(0x4DFFFFFF),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.Center
                        )
                        Text(
                            text = previewCurrent,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color.White,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.Center
                        )
                        Text(
                            text = previewNext,
                            fontSize = 13.sp,
                            color = Color(0x4DFFFFFF),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            textAlign = TextAlign.Center
                        )
                    }
                }

                PlayerTab.QUEUE -> {
                    val curIdx = queue.indexOfFirst { it.id == song.id }
                    val upcoming = if (curIdx >= 0 && curIdx + 1 < queue.size) {
                        queue.subList(curIdx + 1, queue.size)
                    } else emptyList()

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "UP NEXT · ${upcoming.size}",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.sp,
                                color = MelodyTextSecondary
                            )
                            if (upcoming.isNotEmpty()) {
                                Text(
                                    text = "Clear All",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MelodyPrimary,
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(8.dp))
                                        .clickable { MelodyPlayerManager.clearUpcomingQueue() }
                                        .padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                        }

                        // Currently Playing Card
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0x1EFFFFFF))
                                .border(1.dp, MelodyPrimary.copy(alpha = 0.45f), RoundedCornerShape(18.dp))
                                .padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(
                                model = song.getFullCoverUrl(),
                                contentDescription = song.title,
                                modifier = Modifier
                                    .size(48.dp)
                                    .clip(RoundedCornerShape(12.dp)),
                                contentScale = ContentScale.Crop
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(song.title, color = MelodyPrimaryLight, fontWeight = FontWeight.Bold, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(song.artist, color = MelodyTextSecondary, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                            Icon(Icons.Default.GraphicEq, contentDescription = null, tint = MelodyPrimary, modifier = Modifier.size(20.dp))
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        if (upcoming.isEmpty()) {
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxWidth(),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("No upcoming tracks in queue", color = MelodyTextSecondary, fontSize = 13.sp)
                            }
                        } else {
                            LazyColumn(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                itemsIndexed(upcoming, key = { idx, item -> "${item.id}_$idx" }) { _, qSong ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(16.dp))
                                            .background(Color(0x10FFFFFF))
                                            .clickable { MelodyPlayerManager.playSong(qSong, queue) }
                                            .padding(horizontal = 10.dp, vertical = 8.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        AsyncImage(
                                            model = qSong.getFullCoverUrl(),
                                            contentDescription = qSong.title,
                                            modifier = Modifier
                                                .size(44.dp)
                                                .clip(RoundedCornerShape(10.dp)),
                                            contentScale = ContentScale.Crop
                                        )
                                        Spacer(modifier = Modifier.width(12.dp))
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(qSong.title, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                            Text("${qSong.artist} · ${qSong.getFormattedDuration()}", color = MelodyTextSecondary, fontSize = 11.5.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        }
                                        IconButton(
                                            onClick = { MelodyPlayerManager.removeFromQueue(qSong.id) },
                                            modifier = Modifier.size(32.dp)
                                        ) {
                                            Icon(Icons.Default.Close, contentDescription = "Remove", tint = MelodyTextMuted, modifier = Modifier.size(16.dp))
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                PlayerTab.LYRICS -> {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxWidth()
                    ) {
                        // Compact song header card
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0x16FFFFFF))
                                .border(0.75.dp, MelodyGlassBorder, RoundedCornerShape(18.dp))
                                .padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(
                                model = song.getFullCoverUrl(),
                                contentDescription = song.title,
                                modifier = Modifier
                                    .size(44.dp)
                                    .clip(RoundedCornerShape(10.dp)),
                                contentScale = ContentScale.Crop
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(song.title, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(song.artist, color = MelodyTextSecondary, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                            if (syncedLines.isNotEmpty()) {
                                Surface(
                                    shape = RoundedCornerShape(50),
                                    color = MelodyPrimary.copy(alpha = 0.16f)
                                ) {
                                    Text(
                                        text = "SYNCED",
                                        color = MelodyPrimaryLight,
                                        fontSize = 9.sp,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth(),
                            contentAlignment = Alignment.Center
                        ) {
                            when {
                                isLoadingLyrics -> CircularProgressIndicator(color = MelodyPrimary)
                                isInstrumental -> Text("Instrumental Track", color = MelodyTextSecondary, fontSize = 15.sp)
                                syncedLines.isNotEmpty() -> {
                                    LazyColumn(
                                        state = lyricsListState,
                                        modifier = Modifier.fillMaxSize(),
                                        contentPadding = PaddingValues(vertical = 24.dp),
                                        verticalArrangement = Arrangement.spacedBy(16.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        itemsIndexed(syncedLines) { idx, line ->
                                            val isCurrentLine = idx == activeLyricIndex
                                            val isPast = idx < activeLyricIndex
                                            Text(
                                                text = line.text,
                                                fontSize = if (isCurrentLine) 20.sp else 16.sp,
                                                fontWeight = if (isCurrentLine) FontWeight.Bold else FontWeight.Medium,
                                                color = when {
                                                    isCurrentLine -> Color.White
                                                    isPast -> Color(0x55FFFFFF)
                                                    else -> Color(0x88FFFFFF)
                                                },
                                                textAlign = TextAlign.Center,
                                                lineHeight = 26.sp,
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .clip(RoundedCornerShape(12.dp))
                                                    .clickable { onSeekTo(line.timeMs) }
                                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                                            )
                                        }
                                    }
                                }
                                plainLines.isNotEmpty() -> {
                                    LazyColumn(
                                        modifier = Modifier.fillMaxSize(),
                                        contentPadding = PaddingValues(vertical = 16.dp),
                                        verticalArrangement = Arrangement.spacedBy(12.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        itemsIndexed(plainLines) { _, text ->
                                            Text(
                                                text = text,
                                                fontSize = 16.sp,
                                                color = Color(0xCCFFFFFF),
                                                textAlign = TextAlign.Center,
                                                lineHeight = 24.sp
                                            )
                                        }
                                    }
                                }
                                else -> Text(
                                    text = "Lyrics aren't available for this track yet.",
                                    color = MelodyTextSecondary,
                                    fontSize = 14.sp,
                                    textAlign = TextAlign.Center
                                )
                            }
                        }
                    }
                }
            }

            if (playbackError != null) {
                Spacer(modifier = Modifier.height(6.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0x33EF4444))
                        .clickable { onTogglePlay() }
                        .padding(horizontal = 12.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(Icons.Default.ErrorOutline, contentDescription = null, tint = Color(0xFFFCA5A5), modifier = Modifier.size(16.dp))
                    Text(
                        text = "$playbackError · Tap Play to retry",
                        color = Color(0xFFFECACA),
                        fontSize = 11.5.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            // 3. Acid-Lime Scrubber + Elapsed & Remaining Timestamps (Matches Mockup 0:28 / -2:15)
            Slider(
                value = currentSliderPos,
                onValueChange = {
                    isDraggingSlider = true
                    sliderValue = it
                },
                onValueChangeFinished = {
                    isDraggingSlider = false
                    onSeekTo((sliderValue * durationMs).toLong())
                },
                modifier = Modifier.fillMaxWidth(),
                colors = SliderDefaults.colors(
                    thumbColor = MelodyPrimary,
                    activeTrackColor = MelodyPrimary,
                    inactiveTrackColor = Color(0x2CFFFFFF)
                )
            )

            val shownMs = if (isDraggingSlider) (sliderValue * durationMs).toLong() else progressMs
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = formatTime(shownMs),
                    color = MelodyTextSecondary,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
                Text(
                    text = formatRemaining(shownMs, durationMs),
                    color = MelodyTextSecondary,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Medium
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            // 4. Transport Row: Shuffle | Prev Circle | 68.dp #D4F458 Play/Pause | Next Circle | Queue
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = { MelodyPlayerManager.toggleShuffle() }) {
                    Icon(
                        Icons.Default.Shuffle,
                        contentDescription = "Shuffle",
                        tint = if (shuffleOn) MelodyPrimary else Color(0x88FFFFFF),
                        modifier = Modifier.size(22.dp)
                    )
                }

                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF1A1A22))
                        .border(0.75.dp, MelodyGlassBorder, CircleShape)
                        .clickable { onPrev() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        Icons.Default.SkipPrevious,
                        contentDescription = "Previous",
                        tint = Color.White,
                        modifier = Modifier.size(26.dp)
                    )
                }

                // Signature Acid-Lime Play / Pause Circle with dark obsidian icon
                FloatingActionButton(
                    onClick = onTogglePlay,
                    containerColor = MelodyPrimary,
                    contentColor = MelodyOnPrimary,
                    shape = CircleShape,
                    modifier = Modifier.size(68.dp)
                ) {
                    if (isBuffering) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(28.dp),
                            color = MelodyOnPrimary,
                            strokeWidth = 3.dp
                        )
                    } else {
                        Icon(
                            imageVector = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                            contentDescription = if (isPlaying) "Pause" else "Play",
                            modifier = Modifier.size(34.dp)
                        )
                    }
                }

                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF1A1A22))
                        .border(0.75.dp, MelodyGlassBorder, CircleShape)
                        .clickable { onNext() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        Icons.Default.SkipNext,
                        contentDescription = "Next",
                        tint = Color.White,
                        modifier = Modifier.size(26.dp)
                    )
                }

                IconButton(
                    onClick = {
                        activeTab = if (activeTab == PlayerTab.QUEUE) PlayerTab.PLAYING else PlayerTab.QUEUE
                    }
                ) {
                    Icon(
                        Icons.AutoMirrored.Filled.QueueMusic,
                        contentDescription = "Queue",
                        tint = if (activeTab == PlayerTab.QUEUE) MelodyPrimary else Color(0x88FFFFFF),
                        modifier = Modifier.size(24.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // 5. Bottom Sub-Navigation Bar: Queue | Now Playing | Lyrics + Repeat Toggle
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(50))
                    .background(Color(0xFF15151C))
                    .border(0.75.dp, MelodyGlassBorder, RoundedCornerShape(50))
                    .padding(horizontal = 6.dp, vertical = 5.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                listOf(
                    PlayerTab.QUEUE to "Queue",
                    PlayerTab.PLAYING to "Playing",
                    PlayerTab.LYRICS to "Lyrics"
                ).forEach { (tab, label) ->
                    val isSel = activeTab == tab
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(50))
                            .background(if (isSel) MelodyPrimary else Color.Transparent)
                            .clickable { activeTab = tab }
                            .padding(vertical = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = label,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isSel) MelodyOnPrimary else MelodyTextSecondary
                        )
                    }
                }

                IconButton(
                    onClick = { MelodyPlayerManager.cycleRepeat() },
                    modifier = Modifier.size(36.dp)
                ) {
                    Icon(
                        imageVector = if (repeatState == RepeatState.ONE) Icons.Default.RepeatOne else Icons.Default.Repeat,
                        contentDescription = "Repeat",
                        tint = if (repeatState != RepeatState.OFF) MelodyPrimary else MelodyTextMuted,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }

        if (isEqualizerOpen) {
            EqualizerSheet(onDismiss = { isEqualizerOpen = false })
        }
    }
}

@Composable
fun VinylTurntableView(
    song: Song,
    isPlaying: Boolean
) {
    val infiniteTransition = rememberInfiniteTransition(label = "vinyl_spin")
    val rotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 10500, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "vinyl_angle"
    )

    val tonearmAngle by animateFloatAsState(
        targetValue = if (isPlaying) 20f else 0f,
        animationSpec = spring(dampingRatio = 0.78f, stiffness = Spring.StiffnessVeryLow),
        label = "tonearm_angle"
    )

    Box(
        modifier = Modifier
            .fillMaxWidth(0.86f)
            .aspectRatio(1f),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize(0.86f)
                .shadow(28.dp, CircleShape)
                .clip(CircleShape)
                .background(
                    Brush.linearGradient(
                        colors = listOf(Color(0xFF3F3F46), Color(0xFF18181B), Color(0xFF0B0B0F))
                    )
                )
                .padding(4.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .rotate(if (isPlaying) rotation else 0f)
                    .clip(CircleShape)
                    .background(Color(0xFF0C0C0E)),
                contentAlignment = Alignment.Center
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val center = Offset(size.width / 2f, size.height / 2f)
                    val maxR = size.width / 2f
                    val grooveRadii = listOf(
                        0.96f, 0.93f, 0.90f, 0.87f, 0.84f, 0.81f,
                        0.76f, 0.73f, 0.70f, 0.67f, 0.64f, 0.61f,
                        0.56f, 0.53f, 0.50f, 0.47f, 0.43f
                    )
                    grooveRadii.forEachIndexed { idx, frac ->
                        drawCircle(
                            color = if (idx % 3 == 0) Color(0x16FFFFFF) else Color(0x0BFFFFFF),
                            radius = maxR * frac,
                            center = center,
                            style = Stroke(width = 1.1f)
                        )
                    }
                }

                Box(
                    modifier = Modifier
                        .fillMaxSize(0.37f)
                        .clip(CircleShape)
                        .border(2.dp, Color(0xCC000000), CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    AsyncImage(
                        model = song.getFullCoverUrl(),
                        contentDescription = song.title,
                        modifier = Modifier
                            .fillMaxSize()
                            .clip(CircleShape),
                        contentScale = ContentScale.Crop
                    )
                }
            }

            Canvas(modifier = Modifier.fillMaxSize()) {
                val center = Offset(size.width / 2f, size.height / 2f)
                val maxR = size.width / 2f
                drawCircle(
                    brush = Brush.sweepGradient(
                        colorStops = arrayOf(
                            0.00f to Color.Transparent,
                            0.07f to Color(0x28FFFFFF),
                            0.14f to Color.Transparent,
                            0.50f to Color.Transparent,
                            0.57f to Color(0x20FFFFFF),
                            0.64f to Color.Transparent,
                            1.00f to Color.Transparent
                        ),
                        center = center
                    ),
                    radius = maxR * 0.96f,
                    center = center,
                    style = Stroke(width = maxR * 0.54f)
                )
            }

            Box(
                modifier = Modifier
                    .size(16.dp)
                    .clip(CircleShape)
                    .background(Color(0xFF0B0B0F))
                    .border(1.dp, Color(0x33FFFFFF), CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.radialGradient(
                                colors = listOf(Color(0xFFF4F4F5), Color(0xFF71717A), Color(0xFF27272A))
                            )
                        )
                )
            }
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = 6.dp, end = 2.dp),
            contentAlignment = Alignment.TopEnd
        ) {
            Canvas(
                modifier = Modifier
                    .size(96.dp, 196.dp)
                    .graphicsLayer {
                        transformOrigin = TransformOrigin(0.76f, 0.19f)
                        rotationZ = tonearmAngle
                    }
            ) {
                val px = size.width * 0.76f
                val py = size.height * 0.19f
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(Color(0xFF52525B), Color(0xFF18181B)),
                        center = Offset(px, py),
                        radius = 32f
                    ),
                    radius = 30f,
                    center = Offset(px, py)
                )
                val armPath = Path().apply {
                    moveTo(px, py - 16f)
                    lineTo(px, py)
                    cubicTo(
                        px, size.height * 0.48f,
                        px + 6f, size.height * 0.66f,
                        size.width * 0.34f, size.height * 0.86f
                    )
                }
                drawPath(
                    path = armPath,
                    brush = Brush.linearGradient(
                        colors = listOf(Color(0xFFF4F4F5), Color(0xFFA1A1AA), Color(0xFFE4E4E7))
                    ),
                    style = Stroke(width = 6.5f, cap = StrokeCap.Round)
                )
                drawCircle(color = Color(0xFFE4E4E7), radius = 9f, center = Offset(px, py))
                drawCircle(color = Color(0xFF18181B), radius = 4.5f, center = Offset(px, py))
                drawRoundRect(
                    color = Color(0xFF27272A),
                    topLeft = Offset(size.width * 0.24f, size.height * 0.83f),
                    size = Size(20f, 32f),
                    cornerRadius = CornerRadius(5f, 5f)
                )
            }
        }
    }
}

@Composable
fun WaveformAuraView(
    song: Song,
    isPlaying: Boolean
) {
    val infiniteTransition = rememberInfiniteTransition(label = "studio_spectrum")
    val phase by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "spectrum_phase"
    )

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(22.dp)
    ) {
        AsyncImage(
            model = song.getFullCoverUrl(),
            contentDescription = song.title,
            modifier = Modifier
                .fillMaxWidth(0.56f)
                .aspectRatio(1f)
                .shadow(22.dp, CircleShape)
                .clip(CircleShape)
                .border(1.5.dp, MelodyPrimary.copy(alpha = 0.45f), CircleShape),
            contentScale = ContentScale.Crop
        )

        Canvas(
            modifier = Modifier
                .fillMaxWidth(0.90f)
                .height(62.dp)
        ) {
            val barCount = 28
            val spacing = size.width / barCount
            val barW = spacing * 0.48f
            val maxH = size.height * 0.88f

            for (i in 0 until barCount) {
                val normCenter = abs(i - (barCount - 1) / 2f) / (barCount / 2f)
                val envelope = (1f - normCenter * 0.65f).coerceAtLeast(0.22f)
                val h = if (isPlaying) {
                    val w1 = (sin(phase + i * 0.45f) * 0.5f + 0.5f)
                    val w2 = (cos(phase * 1.5f - i * 0.30f) * 0.5f + 0.5f)
                    (8f + (w1 * 0.6f + w2 * 0.4f) * maxH * envelope).coerceAtMost(maxH)
                } else {
                    10f * envelope
                }
                val x = i * spacing + (spacing - barW) / 2f
                drawRoundRect(
                    brush = Brush.verticalGradient(
                        colors = listOf(MelodyPrimaryLight, Color(0x55A855F7)),
                        startY = size.height - h,
                        endY = size.height
                    ),
                    topLeft = Offset(x, size.height - h),
                    size = Size(barW, h),
                    cornerRadius = CornerRadius(barW / 2f, barW / 2f)
                )
            }
        }
    }
}
