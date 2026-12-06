package com.melody.music.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.FileDownload
import androidx.compose.material.icons.filled.GraphicEq
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.melody.music.R
import com.melody.music.data.api.ApiClient
import com.melody.music.data.download.MelodyDownloadManager
import com.melody.music.data.model.PUBLIC_PLAYLISTS
import com.melody.music.data.model.Playlist
import com.melody.music.data.model.Song
import com.melody.music.data.model.getPlaylistSongsFallback
import com.melody.music.player.MelodyPlayerManager
import com.melody.music.ui.theme.*

private data class HeroTheme(
    val start: Color,
    val end: Color,
    val playBg: Color
)

private val HERO_THEMES = listOf(
    HeroTheme(HeroLilacStart, HeroLilacEnd, Color(0xFF1C1230)),
    HeroTheme(HeroLimeStart, HeroLimeEnd, Color(0xFF0B0B0F)),
    HeroTheme(HeroStoneStart, HeroStoneEnd, Color(0xFF141210)),
    HeroTheme(HeroSlateStart, HeroSlateEnd, Color(0xFF0F1622)),
    HeroTheme(HeroRoseStart, HeroRoseEnd, Color(0xFF23101A))
)

@Composable
fun HomeScreen(
    songs: List<Song>,
    onSongClick: (Song, List<Song>) -> Unit,
    onArtistClick: (String) -> Unit,
    onPlaylistClick: (Playlist) -> Unit,
    onOpenSearch: () -> Unit = {},
    onOpenLiked: () -> Unit = {},
    onOpenLibrary: () -> Unit = {},
    onRefresh: (() -> Unit)? = null,
    isLoading: Boolean = false,
    errorMessage: String? = null,
    modifier: Modifier = Modifier
) {
    var selectedLanguage by remember { mutableStateOf("") }
    val languages = listOf("All", "Telugu", "Hindi", "English", "Punjabi", "Phonk", "Slowed")
    var homePlaylists by remember { mutableStateOf(PUBLIC_PLAYLISTS) }

    val currentUser by ApiClient.currentUserFlow.collectAsState()
    val currentSong by MelodyPlayerManager.currentSong.collectAsState()
    val isPlaying by MelodyPlayerManager.isPlaying.collectAsState()

    LaunchedEffect(Unit) {
        try {
            val res = ApiClient.apiService.getPlaylists()
            if (res.success && res.data.isNotEmpty()) {
                val map = LinkedHashMap<Long, Playlist>()
                PUBLIC_PLAYLISTS.forEach { map[it.id] = it }
                res.data.forEach { pl ->
                    val existing = map[pl.id]
                    if (existing != null) {
                        map[pl.id] = pl.copy(
                            coverUrl = pl.coverUrl ?: existing.coverUrl,
                            description = pl.description ?: existing.description,
                            totalSongs = if ((pl.totalSongs ?: 0) > 0) pl.totalSongs else existing.totalSongs
                        )
                    } else if ((pl.totalSongs ?: 0) > 0) {
                        map[pl.id] = pl
                    }
                }
                homePlaylists = map.values.toList()
            }
        } catch (_: Exception) {}
    }

    val greeting = remember(currentUser) {
        val firstName = currentUser?.firstName?.trim()
        if (!firstName.isNullOrEmpty()) {
            "Hi, $firstName"
        } else {
            val hour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
            when {
                hour < 12 -> "Good morning"
                hour < 18 -> "Good afternoon"
                else -> "Good evening"
            }
        }
    }

    val filteredSongs = remember(songs, selectedLanguage) {
        when {
            selectedLanguage.isEmpty() || selectedLanguage == "All" -> songs
            selectedLanguage.equals("Phonk", ignoreCase = true) -> songs.filter {
                it.album?.contains("phonk", true) == true ||
                    it.album?.contains("brazil", true) == true ||
                    it.language?.equals("phonk", true) == true ||
                    it.title.contains("phonk", true) ||
                    it.title.contains("montagem", true)
            }
            selectedLanguage.equals("Slowed", ignoreCase = true) -> songs.filter {
                it.title.contains("slowed", true) ||
                    it.title.contains("reverb", true) ||
                    it.album?.contains("slowed", true) == true
            }
            else -> songs.filter {
                it.language?.equals(selectedLanguage, ignoreCase = true) == true ||
                    it.album?.contains(selectedLanguage, ignoreCase = true) == true
            }
        }
    }

    val featuredArtists = remember {
        listOf(
            "Sidhu Moose Wala",
            "Yo Yo Honey Singh",
            "The Weeknd",
            "Lana Del Rey",
            "Ariana Grande",
            "2Pac",
            "50 Cent"
        )
    }

    val heroPlaylists = remember(homePlaylists) { homePlaylists.take(5) }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MelodyBg)
    ) {
        // Subtle Top-Left Warm Plum / Rose Ambient Aura (Matches Reference Mockup Screen 1)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(340.dp)
                .background(
                    Brush.radialGradient(
                        colors = listOf(
                            Color(0x52E05AB2),
                            Color(0x267C46C8),
                            Color.Transparent
                        ),
                        center = Offset(120f, 80f),
                        radius = 680f
                    )
                )
        )

        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding(),
            contentPadding = PaddingValues(bottom = 178.dp)
        ) {
            // 1. Top Editorial Bar: Visible Circular Melody Logo left + Circular Search & Liked right
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.ic_melody_logo),
                            contentDescription = "Melody Logo",
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .border(1.dp, Color(0x28FFFFFF), CircleShape),
                            contentScale = ContentScale.Crop
                        )
                        Text(
                            text = "Melody",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White,
                            letterSpacing = (-0.4).sp
                        )
                    }

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(Color(0xCC1B1B24))
                                .border(0.75.dp, MelodyGlassBorder, CircleShape)
                                .clickable { onOpenSearch() },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.Search,
                                contentDescription = "Search",
                                tint = Color.White,
                                modifier = Modifier.size(20.dp)
                            )
                        }

                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(Color(0xCC1B1B24))
                                .border(0.75.dp, MelodyGlassBorder, CircleShape)
                                .clickable { onOpenLiked() },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.FavoriteBorder,
                                contentDescription = "Liked Songs",
                                tint = Color.White,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }

            // 2. Greeting + Acid-Lime Pill Filter Rail
            item {
                Column(modifier = Modifier.padding(horizontal = 18.dp)) {
                    Text(
                        text = greeting,
                        fontSize = 30.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        letterSpacing = (-0.6).sp
                    )
                    Spacer(modifier = Modifier.height(14.dp))
                }

                LazyRow(
                    contentPadding = PaddingValues(horizontal = 18.dp),
                    horizontalArrangement = Arrangement.spacedBy(9.dp)
                ) {
                    items(languages) { lang ->
                        val isSelected = (selectedLanguage.isEmpty() && lang == "All") || selectedLanguage == lang
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(if (isSelected) MelodyPrimary else Color(0xFF1A1A22))
                                .border(
                                    width = if (isSelected) 0.dp else 0.75.dp,
                                    color = if (isSelected) Color.Transparent else MelodyGlassBorder,
                                    shape = RoundedCornerShape(50)
                                )
                                .clickable { selectedLanguage = if (lang == "All") "" else lang }
                                .padding(horizontal = 18.dp, vertical = 9.dp)
                        ) {
                            Text(
                                text = lang,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (isSelected) MelodyOnPrimary else Color(0xCCFFFFFF)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(22.dp))
            }

            if (selectedLanguage.isEmpty()) {
                // 3. Curated & trending — Wide Pastel/Acid-Lime Editorial Hero Banner Cards
                item {
                    Text(
                        text = "Curated & trending",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 18.dp, vertical = 2.dp)
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 18.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        itemsIndexed(heroPlaylists) { idx, playlist ->
                            val theme = HERO_THEMES[idx % HERO_THEMES.size]
                            val plSongs = remember(playlist, songs) {
                                getPlaylistSongsFallback(playlist, songs)
                            }
                            val isThisPlaying = isPlaying && currentSong != null && plSongs.any { it.id == currentSong?.id }

                            EditorialHeroCard(
                                playlist = playlist,
                                trackCount = playlist.totalSongs ?: plSongs.size,
                                theme = theme,
                                isPlayingThis = isThisPlaying,
                                onCardClick = { onPlaylistClick(playlist) },
                                onPlayClick = {
                                    if (isThisPlaying) {
                                        MelodyPlayerManager.togglePlay()
                                    } else if (plSongs.isNotEmpty()) {
                                        onSongClick(plSongs.first(), plSongs)
                                    } else {
                                        onPlaylistClick(playlist)
                                    }
                                }
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(24.dp))
                }

                // 4. Top daily playlists — Clean Editorial Rows with Right Circular Play Buttons
                item {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Top daily playlists",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                        Text(
                            text = "See all",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = MelodyTextSecondary,
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .clickable { onOpenLibrary() }
                                .padding(horizontal = 6.dp, vertical = 4.dp)
                        )
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                }

                items(homePlaylists.take(6), key = { "daily_${it.id}" }) { playlist ->
                    val plSongs = remember(playlist, songs) {
                        getPlaylistSongsFallback(playlist, songs)
                    }
                    val isActive = currentSong != null && plSongs.any { it.id == currentSong?.id }
                    EditorialPlaylistRow(
                        playlist = playlist,
                        songCount = playlist.totalSongs ?: plSongs.size,
                        isActive = isActive,
                        isPlaying = isActive && isPlaying,
                        onRowClick = { onPlaylistClick(playlist) },
                        onPlayClick = {
                            if (isActive) {
                                MelodyPlayerManager.togglePlay()
                            } else if (plSongs.isNotEmpty()) {
                                onSongClick(plSongs.first(), plSongs)
                            } else {
                                onPlaylistClick(playlist)
                            }
                        },
                        modifier = Modifier.padding(horizontal = 18.dp, vertical = 4.dp)
                    )
                }

                // 5. Popular Artists
                item {
                    Spacer(modifier = Modifier.height(22.dp))
                    Text(
                        text = "Popular Artists",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 18.dp)
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 18.dp),
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        items(featuredArtists) { artistName ->
                            val profile = ARTIST_PROFILES[artistName]
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                modifier = Modifier
                                    .width(86.dp)
                                    .clickable { onArtistClick(artistName) }
                            ) {
                                AsyncImage(
                                    model = profile?.imageUrl ?: "https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg",
                                    contentDescription = artistName,
                                    modifier = Modifier
                                        .size(78.dp)
                                        .clip(CircleShape)
                                        .border(1.dp, MelodyGlassBorder, CircleShape),
                                    contentScale = ContentScale.Crop
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = artistName,
                                    color = Color.White,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(24.dp))
                }
            }

            // 6. Featured / Filtered Tracks Section
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 4.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (selectedLanguage.isEmpty()) "Featured Tracks" else "$selectedLanguage Tracks",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    if (onRefresh != null) {
                        IconButton(onClick = onRefresh, modifier = Modifier.size(34.dp)) {
                            Icon(
                                Icons.Default.Refresh,
                                contentDescription = "Refresh Catalog",
                                tint = MelodyTextSecondary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
            }

            if (filteredSongs.isEmpty()) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 44.dp, horizontal = 24.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            when {
                                songs.isNotEmpty() -> {
                                    Text(
                                        "No tracks matched \"$selectedLanguage\".",
                                        color = MelodyTextSecondary,
                                        fontSize = 13.sp
                                    )
                                    Button(
                                        onClick = { selectedLanguage = "" },
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = MelodyPrimary,
                                            contentColor = MelodyOnPrimary
                                        ),
                                        shape = RoundedCornerShape(50)
                                    ) {
                                        Text("Show All Tracks", fontWeight = FontWeight.Bold)
                                    }
                                }
                                !errorMessage.isNullOrBlank() && !isLoading -> {
                                    Text(errorMessage, color = Color(0xFFFCA5A5), fontSize = 13.sp)
                                    if (onRefresh != null) {
                                        Button(
                                            onClick = onRefresh,
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = MelodyPrimary,
                                                contentColor = MelodyOnPrimary
                                            ),
                                            shape = RoundedCornerShape(50)
                                        ) {
                                            Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text("Retry", fontWeight = FontWeight.Bold)
                                        }
                                    }
                                }
                                else -> {
                                    CircularProgressIndicator(color = MelodyPrimary, modifier = Modifier.size(34.dp))
                                    Text("Loading Melody Studio...", color = MelodyTextSecondary, fontSize = 13.sp)
                                }
                            }
                        }
                    }
                }
            } else {
                items(filteredSongs.take(if (selectedLanguage.isEmpty()) 40 else filteredSongs.size), key = { it.id }) { song ->
                    Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp)) {
                        SongListItem(
                            song = song,
                            onClick = { onSongClick(song, filteredSongs) }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun EditorialHeroCard(
    playlist: Playlist,
    trackCount: Int,
    theme: HeroTheme,
    isPlayingThis: Boolean,
    onCardClick: () -> Unit,
    onPlayClick: () -> Unit
) {
    val cardShape = RoundedCornerShape(28.dp)
    Box(
        modifier = Modifier
            .width(302.dp)
            .height(176.dp)
            .clip(cardShape)
            .background(
                Brush.linearGradient(
                    colors = listOf(theme.start, theme.end),
                    start = Offset(0f, 0f),
                    end = Offset(720f, 440f)
                )
            )
            .clickable { onCardClick() }
    ) {
        // Right-side blended artwork
        Box(
            modifier = Modifier
                .align(Alignment.CenterEnd)
                .fillMaxHeight()
                .fillMaxWidth(0.56f)
        ) {
            AsyncImage(
                model = playlist.coverUrl ?: "https://melody-chi-nine.vercel.app/Melody-Logo-512.png",
                contentDescription = playlist.name,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Crop
            )
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.horizontalGradient(
                            colors = listOf(theme.end, theme.end.copy(alpha = 0.25f), Color.Transparent)
                        )
                    )
            )
        }

        // Left editorial title, subtitle & dark Play circle
        Column(
            modifier = Modifier
                .fillMaxHeight()
                .fillMaxWidth(0.64f)
                .padding(18.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text(
                    text = playlist.name,
                    color = Color(0xFF0B0B0F),
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    letterSpacing = (-0.4).sp
                )
                Text(
                    text = playlist.description ?: "$trackCount curated tracks",
                    color = Color(0xB80B0B0F),
                    fontSize = 12.sp,
                    lineHeight = 16.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(theme.playBg)
                        .clickable { onPlayClick() },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (isPlayingThis) Icons.Default.Pause else Icons.Default.PlayArrow,
                        contentDescription = if (isPlayingThis) "Pause" else "Play",
                        tint = Color.White,
                        modifier = Modifier.size(22.dp)
                    )
                }

                Text(
                    text = "$trackCount songs",
                    color = Color(0xB30B0B0F),
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

@Composable
fun EditorialPlaylistRow(
    playlist: Playlist,
    songCount: Int,
    isActive: Boolean,
    isPlaying: Boolean,
    onRowClick: () -> Unit,
    onPlayClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(if (isActive) Color(0x14FFFFFF) else Color.Transparent)
            .clickable { onRowClick() }
            .padding(horizontal = 6.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(
            model = playlist.coverUrl ?: "https://melody-chi-nine.vercel.app/Melody-Logo-512.png",
            contentDescription = playlist.name,
            modifier = Modifier
                .size(54.dp)
                .clip(RoundedCornerShape(14.dp))
                .border(0.75.dp, MelodyGlassBorder, RoundedCornerShape(14.dp)),
            contentScale = ContentScale.Crop
        )

        Spacer(modifier = Modifier.width(14.dp))

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = playlist.name,
                color = if (isActive) MelodyPrimary else Color.White,
                fontSize = 15.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = "By Melody · $songCount Songs",
                color = MelodyTextSecondary,
                fontSize = 12.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }

        Spacer(modifier = Modifier.width(10.dp))

        // Right circular play button matching reference mockup
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(if (isActive) MelodyPrimary else Color(0xFF1C1C24))
                .border(
                    width = if (isActive) 0.dp else 0.75.dp,
                    color = if (isActive) Color.Transparent else MelodyGlassBorder,
                    shape = CircleShape
                )
                .clickable { onPlayClick() },
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                contentDescription = if (isPlaying) "Pause" else "Play",
                tint = if (isActive) MelodyOnPrimary else Color.White,
                modifier = Modifier.size(20.dp)
            )
        }
    }
}

@Composable
fun SongListItem(
    song: Song,
    onClick: () -> Unit,
    trailingContent: (@Composable () -> Unit)? = null
) {
    val context = LocalContext.current
    val currentSong by MelodyPlayerManager.currentSong.collectAsState()
    val isPlaying by MelodyPlayerManager.isPlaying.collectAsState()
    val downloadedSongs by MelodyDownloadManager.downloadedSongs.collectAsState()
    val downloadingIds by MelodyDownloadManager.downloadingIds.collectAsState()
    val progressMap by MelodyDownloadManager.downloadProgress.collectAsState()

    val isCurrent = currentSong?.id == song.id
    val isDownloaded = downloadedSongs.any { it.songId == song.id }
    val isDownloading = downloadingIds.contains(song.id)
    val downloadPct = progressMap[song.id]

    val rowShape = RoundedCornerShape(18.dp)
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(rowShape)
            .background(if (isCurrent) Color(0x16FFFFFF) else Color.Transparent)
            .border(
                width = if (isCurrent) 0.75.dp else 0.dp,
                color = if (isCurrent) MelodyPrimary.copy(alpha = 0.35f) else Color.Transparent,
                shape = rowShape
            )
            .clickable { onClick() }
            .padding(horizontal = 8.dp, vertical = 7.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(52.dp)
                .clip(RoundedCornerShape(14.dp)),
            contentAlignment = Alignment.Center
        ) {
            AsyncImage(
                model = song.getFullCoverUrl(),
                contentDescription = song.title,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Crop
            )
            if (isCurrent && isPlaying) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color(0x880B0B0F)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.GraphicEq,
                        contentDescription = "Playing",
                        tint = MelodyPrimary,
                        modifier = Modifier.size(22.dp)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.width(12.dp))

        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = song.title,
                fontSize = 15.sp,
                fontWeight = FontWeight.SemiBold,
                color = if (isCurrent) MelodyPrimary else Color.White,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(modifier = Modifier.height(2.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                if (isDownloaded) {
                    Icon(
                        imageVector = Icons.Default.DownloadDone,
                        contentDescription = "Offline Ready",
                        tint = MelodyOffline,
                        modifier = Modifier.size(13.dp)
                    )
                }
                Text(
                    text = "${song.artist} · ${song.getFormattedDuration()}",
                    fontSize = 12.sp,
                    color = MelodyTextSecondary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        // Offline Download Button (Android Exclusive)
        IconButton(
            onClick = {
                if (isDownloaded) {
                    MelodyDownloadManager.removeDownload(context, song.id)
                } else if (!isDownloading) {
                    MelodyDownloadManager.downloadSong(context, song)
                }
            },
            modifier = Modifier.size(36.dp)
        ) {
            when {
                isDownloading -> {
                    Box(contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(20.dp),
                            color = MelodyPrimary,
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
                }
                isDownloaded -> {
                    Icon(
                        imageVector = Icons.Default.DownloadDone,
                        contentDescription = "Downloaded Offline",
                        tint = MelodyOffline,
                        modifier = Modifier.size(19.dp)
                    )
                }
                else -> {
                    Icon(
                        imageVector = Icons.Default.FileDownload,
                        contentDescription = "Download for Offline Play",
                        tint = MelodyTextSecondary,
                        modifier = Modifier.size(19.dp)
                    )
                }
            }
        }

        if (trailingContent != null) {
            trailingContent()
        } else {
            Spacer(modifier = Modifier.width(4.dp))
            // Right circular Play/Pause circle matching reference mockup
            Box(
                modifier = Modifier
                    .size(38.dp)
                    .clip(CircleShape)
                    .background(if (isCurrent) MelodyPrimary else Color(0xFF1C1C24))
                    .border(
                        width = if (isCurrent) 0.dp else 0.75.dp,
                        color = if (isCurrent) Color.Transparent else MelodyGlassBorder,
                        shape = CircleShape
                    )
                    .clickable {
                        if (isCurrent) MelodyPlayerManager.togglePlay() else onClick()
                    },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (isCurrent && isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                    contentDescription = if (isCurrent && isPlaying) "Pause" else "Play",
                    tint = if (isCurrent) MelodyOnPrimary else Color.White,
                    modifier = Modifier.size(19.dp)
                )
            }
        }
    }
}
