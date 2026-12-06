package com.melody.music.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.melody.music.data.api.ApiClient
import com.melody.music.data.download.DownloadedSong
import com.melody.music.data.download.MelodyDownloadManager
import com.melody.music.data.model.PUBLIC_PLAYLISTS
import com.melody.music.data.model.Playlist
import com.melody.music.data.model.Song
import com.melody.music.data.model.getPlaylistSongsFallback
import com.melody.music.data.model.isSystemPlaylist
import com.melody.music.player.MelodyPlayerManager
import com.melody.music.ui.theme.*
import kotlinx.coroutines.launch

@Composable
fun LibraryScreen(
    songs: List<Song>,
    onSongClick: (Song, List<Song>) -> Unit,
    onArtistClick: (String) -> Unit,
    onBackHome: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    var selectedFilter by remember { mutableStateOf("All") }
    val filters = listOf("All", "Playlists", "Liked Songs", "Downloaded", "Artists")

    val likedSongIds by MelodyPlayerManager.likedSongIds.collectAsState()
    val downloadedSongs by MelodyDownloadManager.downloadedSongs.collectAsState()
    val currentSong by MelodyPlayerManager.currentSong.collectAsState()
    val isPlaying by MelodyPlayerManager.isPlaying.collectAsState()
    val isShuffle by MelodyPlayerManager.isShuffle.collectAsState()

    val likedSongs = remember(likedSongIds, songs) {
        songs.filter { likedSongIds.contains(it.id) }
    }
    val playlistTracksMap = remember(songs) {
        PUBLIC_PLAYLISTS.associate { pl -> pl.id to getPlaylistSongsFallback(pl, songs) }
    }

    var activeSubView by remember { mutableStateOf<String?>(null) }
    var selectedPlaylist by remember { mutableStateOf<Playlist?>(null) }
    var playlists by remember { mutableStateOf<List<Playlist>>(PUBLIC_PLAYLISTS) }
    var showCreateDialog by remember { mutableStateOf(false) }
    var newPlaylistName by remember { mutableStateOf("") }
    val coroutineScope = rememberCoroutineScope()

    fun refreshPlaylists() {
        coroutineScope.launch {
            try {
                val res = ApiClient.apiService.getPlaylists()
                if (res.success && res.data.isNotEmpty()) {
                    val map = LinkedHashMap<Long, Playlist>()
                    PUBLIC_PLAYLISTS.forEach { map[it.id] = it }
                    res.data.forEach {
                        val existing = map[it.id]
                        map[it.id] = it.copy(coverUrl = it.coverUrl ?: existing?.coverUrl)
                    }
                    playlists = map.values.toList()
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    LaunchedEffect(Unit) {
        refreshPlaylists()
    }

    BackHandler(enabled = activeSubView != null || selectedPlaylist != null || showCreateDialog) {
        if (showCreateDialog) {
            showCreateDialog = false
            newPlaylistName = ""
        } else if (activeSubView != null) {
            activeSubView = null
        } else if (selectedPlaylist != null) {
            selectedPlaylist = null
            refreshPlaylists()
        }
    }

    if (activeSubView == "LIKED") {
        LikedSongsScreen(
            likedSongs = likedSongs,
            onBack = { activeSubView = null },
            onSongClick = { song -> onSongClick(song, likedSongs) }
        )
        return
    }

    if (activeSubView == "DOWNLOADED") {
        DownloadedSongsScreen(
            downloaded = downloadedSongs,
            onBack = { activeSubView = null },
            onSongClick = { song -> onSongClick(song, downloadedSongs.map { it.toSong() }) }
        )
        return
    }

    if (selectedPlaylist != null) {
        CustomPlaylistScreen(
            playlist = selectedPlaylist!!,
            allSongs = songs,
            onBack = {
                selectedPlaylist = null
                refreshPlaylists()
            },
            onSongClick = { song, playlistSongs -> onSongClick(song, playlistSongs) },
            onPlaylistDeleted = {
                selectedPlaylist = null
                refreshPlaylists()
            }
        )
        return
    }

    if (showCreateDialog) {
        AlertDialog(
            onDismissRequest = {
                showCreateDialog = false
                newPlaylistName = ""
            },
            title = { Text("New Playlist", fontWeight = FontWeight.Bold, color = Color.White) },
            text = {
                Column {
                    Text(
                        text = "Give your playlist a name to sync to your cloud library.",
                        fontSize = 13.sp,
                        color = MelodyTextSecondary,
                        modifier = Modifier.padding(bottom = 12.dp)
                    )
                    OutlinedTextField(
                        value = newPlaylistName,
                        onValueChange = { newPlaylistName = it },
                        placeholder = { Text("Late Night Drives", color = MelodyTextMuted) },
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = MelodyPrimary,
                            unfocusedBorderColor = MelodyBorder,
                            focusedTextColor = Color.White,
                            unfocusedTextColor = Color.White
                        ),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            containerColor = MelodyCardSolid,
            confirmButton = {
                Button(
                    onClick = {
                        val name = newPlaylistName.trim()
                        if (name.isNotEmpty()) {
                            coroutineScope.launch {
                                try {
                                    val res = ApiClient.apiService.createPlaylist(mapOf("name" to name))
                                    if (res.isSuccessful) {
                                        refreshPlaylists()
                                    }
                                } catch (e: Exception) {
                                    e.printStackTrace()
                                }
                            }
                            showCreateDialog = false
                            newPlaylistName = ""
                        }
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MelodyPrimary,
                        contentColor = MelodyOnPrimary
                    ),
                    enabled = newPlaylistName.trim().isNotEmpty()
                ) {
                    Text("Create", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = {
                    showCreateDialog = false
                    newPlaylistName = ""
                }) {
                    Text("Cancel", color = MelodyTextSecondary)
                }
            }
        )
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(MelodyBg)
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding(),
            contentPadding = PaddingValues(bottom = 220.dp)
        ) {
            // Centered "My Music" Editorial Header (Matches Reference Mockup Screen 3!)
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF1A1A22))
                            .border(0.75.dp, MelodyGlassBorder, CircleShape)
                            .clickable { onBackHome() },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = Color.White,
                            modifier = Modifier.size(19.dp)
                        )
                    }

                    Text(
                        text = "My Music",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )

                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF1A1A22))
                            .border(0.75.dp, MelodyGlassBorder, CircleShape)
                            .clickable { showCreateDialog = true },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.Add,
                            contentDescription = "New Playlist",
                            tint = MelodyPrimary,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }

            // Acid-Lime Pill Filter Bar
            item {
                LazyRow(
                    contentPadding = PaddingValues(horizontal = 18.dp),
                    horizontalArrangement = Arrangement.spacedBy(9.dp)
                ) {
                    items(filters) { filter ->
                        val isSelected = selectedFilter == filter
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(if (isSelected) MelodyPrimary else Color(0xFF1A1A22))
                                .border(
                                    width = if (isSelected) 0.dp else 0.75.dp,
                                    color = if (isSelected) Color.Transparent else MelodyGlassBorder,
                                    shape = RoundedCornerShape(50)
                                )
                                .clickable { selectedFilter = filter }
                                .padding(horizontal = 18.dp, vertical = 9.dp)
                        ) {
                            Text(
                                text = filter,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (isSelected) MelodyOnPrimary else Color(0xCCFFFFFF)
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(16.dp))
            }

            // Liked Songs & Offline Shortcuts when All
            if (selectedFilter == "All") {
                item {
                    EditorialShortcutRow(
                        title = "Liked Songs",
                        subtitle = "Auto-synced · ${likedSongs.size} Songs",
                        icon = Icons.Default.Favorite,
                        onRowClick = { activeSubView = "LIKED" },
                        onPlayClick = {
                            if (likedSongs.isNotEmpty()) onSongClick(likedSongs.first(), likedSongs)
                            else activeSubView = "LIKED"
                        }
                    )
                    val totalMb = String.format("%.1f", MelodyDownloadManager.getTotalDownloadedBytes() / (1024.0 * 1024.0))
                    EditorialShortcutRow(
                        title = "Downloaded Music",
                        subtitle = "${downloadedSongs.size} Songs ($totalMb MB) · Offline",
                        icon = Icons.Default.DownloadDone,
                        onRowClick = { activeSubView = "DOWNLOADED" },
                        onPlayClick = {
                            if (downloadedSongs.isNotEmpty()) {
                                val list = downloadedSongs.map { it.toSong() }
                                onSongClick(list.first(), list)
                            } else {
                                activeSubView = "DOWNLOADED"
                            }
                        }
                    )
                }
            }

            // Playlists (Custom + Curated)
            if (selectedFilter == "All" || selectedFilter == "Playlists") {
                val customPlaylists = playlists.filter { !isSystemPlaylist(it.id) }
                items(customPlaylists, key = { "custom_${it.id}" }) { pl ->
                    EditorialShortcutRow(
                        title = pl.name,
                        subtitle = "Your Playlist · ${pl.totalSongs ?: 0} Songs",
                        icon = Icons.AutoMirrored.Filled.QueueMusic,
                        onRowClick = { selectedPlaylist = pl },
                        onPlayClick = { selectedPlaylist = pl }
                    )
                }

                items(PUBLIC_PLAYLISTS, key = { "pub_${it.id}" }) { pl ->
                    val plSongs = playlistTracksMap[pl.id].orEmpty()
                    val isActive = currentSong != null && plSongs.any { it.id == currentSong?.id }
                    EditorialPlaylistRow(
                        playlist = pl,
                        songCount = pl.totalSongs ?: plSongs.size,
                        isActive = isActive,
                        isPlaying = isActive && isPlaying,
                        onRowClick = { selectedPlaylist = pl },
                        onPlayClick = {
                            if (isActive) {
                                MelodyPlayerManager.togglePlay()
                            } else if (plSongs.isNotEmpty()) {
                                onSongClick(plSongs.first(), plSongs)
                            } else {
                                selectedPlaylist = pl
                            }
                        },
                        modifier = Modifier.padding(horizontal = 18.dp, vertical = 4.dp)
                    )
                }
            }

            // Direct Liked Songs Tab
            if (selectedFilter == "Liked Songs") {
                if (likedSongs.isEmpty()) {
                    item {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 60.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text("No liked songs yet. Tap the heart on any track.", color = MelodyTextSecondary, fontSize = 13.sp)
                        }
                    }
                } else {
                    items(likedSongs, key = { "liked_${it.id}" }) { song ->
                        Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 3.dp)) {
                            SongListItem(song = song, onClick = { onSongClick(song, likedSongs) })
                        }
                    }
                }
            }

            // Direct Downloaded Tab
            if (selectedFilter == "Downloaded") {
                if (downloadedSongs.isEmpty()) {
                    item {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 60.dp, start = 24.dp, end = 24.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                "No offline downloads yet. Tap the download icon on any track to save locally.",
                                color = MelodyTextSecondary,
                                fontSize = 13.sp
                            )
                        }
                    }
                } else {
                    val offlineList = downloadedSongs.map { it.toSong() }
                    items(offlineList, key = { "dl_${it.id}" }) { song ->
                        Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 3.dp)) {
                            SongListItem(song = song, onClick = { onSongClick(song, offlineList) })
                        }
                    }
                }
            }

            // Artists Tab
            if (selectedFilter == "Artists") {
                val allFeaturedArtists = listOf(
                    "Sidhu Moose Wala",
                    "Yo Yo Honey Singh",
                    "The Weeknd",
                    "Lana Del Rey",
                    "Ariana Grande",
                    "2Pac",
                    "50 Cent"
                )
                items(allFeaturedArtists) { artistName ->
                    val profile = ARTIST_PROFILES[artistName]
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onArtistClick(artistName) }
                            .padding(horizontal = 20.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        AsyncImage(
                            model = profile?.imageUrl ?: "https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg",
                            contentDescription = artistName,
                            modifier = Modifier
                                .size(54.dp)
                                .clip(CircleShape)
                                .border(0.75.dp, MelodyGlassBorder, CircleShape),
                            contentScale = ContentScale.Crop
                        )
                        Spacer(modifier = Modifier.width(14.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(artistName, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, color = Color.White)
                            Text("Verified Artist", fontSize = 12.sp, color = MelodyTextSecondary)
                        }
                        Icon(Icons.Default.ChevronRight, contentDescription = null, tint = MelodyTextMuted)
                    }
                }
            }
        }

        // Floating Dark Frosted Quick-Play / Shuffle Capsule (Exact Bottom Overlay of Screen 3!)
        val bottomInset = if (currentSong != null) 142.dp else 82.dp
        val pillShape = RoundedCornerShape(50)
        Row(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(bottom = bottomInset)
                .clip(pillShape)
                .background(
                    Brush.verticalGradient(
                        colors = listOf(Color(0xEE22222C), Color(0xF615151D))
                    )
                )
                .border(1.dp, MelodyGlassHighlight, pillShape)
                .padding(horizontal = 8.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp, 36.dp)
                    .clip(RoundedCornerShape(50))
                    .clickable {
                        val pool = when (selectedFilter) {
                            "Liked Songs" -> likedSongs.ifEmpty { songs }
                            "Downloaded" -> downloadedSongs.map { it.toSong() }.ifEmpty { songs }
                            else -> songs
                        }
                        if (pool.isNotEmpty()) onSongClick(pool.first(), pool)
                    },
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.PlayArrow, contentDescription = "Play Library", tint = Color.White, modifier = Modifier.size(22.dp))
            }

            Box(
                modifier = Modifier
                    .width(1.dp)
                    .height(18.dp)
                    .background(Color(0x28FFFFFF))
            )

            Box(
                modifier = Modifier
                    .size(44.dp, 36.dp)
                    .clip(RoundedCornerShape(50))
                    .clickable {
                        val pool = when (selectedFilter) {
                            "Liked Songs" -> likedSongs.ifEmpty { songs }
                            "Downloaded" -> downloadedSongs.map { it.toSong() }.ifEmpty { songs }
                            else -> songs
                        }
                        if (pool.isNotEmpty()) {
                            if (!isShuffle) MelodyPlayerManager.toggleShuffle()
                            onSongClick(pool.random(), pool)
                        }
                    },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    Icons.Default.Shuffle,
                    contentDescription = "Shuffle Library",
                    tint = if (isShuffle) MelodyPrimary else Color.White,
                    modifier = Modifier.size(19.dp)
                )
            }
        }
    }
}

@Composable
private fun EditorialShortcutRow(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    onRowClick: () -> Unit,
    onPlayClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 4.dp)
            .clip(RoundedCornerShape(18.dp))
            .clickable { onRowClick() }
            .padding(horizontal = 6.dp, vertical = 6.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(54.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(MelodyPrimary.copy(alpha = 0.14f))
                .border(0.75.dp, MelodyPrimary.copy(alpha = 0.35f), RoundedCornerShape(14.dp)),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, contentDescription = title, tint = MelodyPrimary, modifier = Modifier.size(24.dp))
        }

        Spacer(modifier = Modifier.width(14.dp))

        Column(modifier = Modifier.weight(1f)) {
            Text(title, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Spacer(modifier = Modifier.height(2.dp))
            Text(subtitle, color = MelodyTextSecondary, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }

        Spacer(modifier = Modifier.width(10.dp))

        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .background(Color(0xFF1C1C24))
                .border(0.75.dp, MelodyGlassBorder, CircleShape)
                .clickable { onPlayClick() },
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Default.PlayArrow, contentDescription = "Play", tint = Color.White, modifier = Modifier.size(20.dp))
        }
    }
}

@Composable
fun CustomPlaylistScreen(
    playlist: Playlist,
    allSongs: List<Song> = emptyList(),
    onBack: () -> Unit,
    onSongClick: (Song, List<Song>) -> Unit,
    onPlaylistDeleted: () -> Unit
) {
    BackHandler { onBack() }
    val fallbackSongs = remember(playlist, allSongs) { getPlaylistSongsFallback(playlist, allSongs) }
    var songs by remember { mutableStateOf(fallbackSongs) }
    var isLoading by remember { mutableStateOf(fallbackSongs.isEmpty()) }
    var showDeleteConfirm by remember { mutableStateOf(false) }
    val coroutineScope = rememberCoroutineScope()

    LaunchedEffect(fallbackSongs) {
        if (songs.isEmpty() && fallbackSongs.isNotEmpty()) {
            songs = fallbackSongs
            isLoading = false
        }
    }

    LaunchedEffect(allSongs) {
        val recomputed = getPlaylistSongsFallback(playlist, allSongs)
        if (recomputed.isNotEmpty() && (songs.isEmpty() || songs.size < recomputed.size)) {
            songs = recomputed
            isLoading = false
        }
    }

    fun loadSongs() {
        coroutineScope.launch {
            if (songs.isEmpty()) isLoading = true
            try {
                val res = ApiClient.apiService.getPlaylistSongs(playlist.id)
                val combined = linkedMapOf<Long, Song>()
                if (res.success && res.songs.isNotEmpty()) {
                    res.songs.forEach { combined[it.id] = it }
                }
                fallbackSongs.forEach {
                    if (!combined.containsKey(it.id)) combined[it.id] = it
                }
                if (combined.isNotEmpty()) songs = combined.values.toList()
            } catch (_: Exception) {
                if (songs.isEmpty() && fallbackSongs.isNotEmpty()) songs = fallbackSongs
            } finally {
                isLoading = false
            }
        }
    }

    LaunchedEffect(playlist.id) { loadSongs() }

    if (showDeleteConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("Delete Playlist", color = Color.White, fontWeight = FontWeight.Bold) },
            text = { Text("Are you sure you want to delete '${playlist.name}'? This cannot be undone.", color = MelodyTextSecondary) },
            containerColor = MelodyCardSolid,
            confirmButton = {
                TextButton(
                    onClick = {
                        showDeleteConfirm = false
                        coroutineScope.launch {
                            try {
                                ApiClient.apiService.deletePlaylist(playlist.id)
                                onPlaylistDeleted()
                            } catch (e: Exception) {
                                e.printStackTrace()
                            }
                        }
                    }
                ) {
                    Text("Delete", color = Color(0xFFEF4444), fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) {
                    Text("Cancel", color = MelodyTextSecondary)
                }
            }
        )
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MelodyBg),
        contentPadding = PaddingValues(bottom = 180.dp)
    ) {
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(255.dp)
                    .background(
                        Brush.verticalGradient(listOf(Color(0xFF1F1F29), Color(0xFF13131A), MelodyBg))
                    )
                    .statusBarsPadding()
                    .padding(16.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier
                            .size(40.dp)
                            .background(Color(0x66000000), CircleShape)
                    ) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }

                    if (!isSystemPlaylist(playlist.id)) {
                        IconButton(
                            onClick = { showDeleteConfirm = true },
                            modifier = Modifier
                                .size(40.dp)
                                .background(Color(0x66000000), CircleShape)
                        ) {
                            Icon(Icons.Default.Delete, contentDescription = "Delete Playlist", tint = Color.White)
                        }
                    }
                }

                Row(
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(bottom = 8.dp),
                    verticalAlignment = Alignment.Bottom,
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    AsyncImage(
                        model = playlist.coverUrl ?: "https://melody-chi-nine.vercel.app/Melody-Logo-512.png",
                        contentDescription = playlist.name,
                        modifier = Modifier
                            .size(110.dp)
                            .clip(RoundedCornerShape(18.dp)),
                        contentScale = ContentScale.Crop
                    )

                    Column {
                        Text(
                            text = if (isSystemPlaylist(playlist.id)) "CURATED MIX" else "YOUR PLAYLIST",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.ExtraBold,
                            letterSpacing = 1.sp,
                            color = MelodyPrimary
                        )
                        Text(
                            text = playlist.name,
                            fontSize = 24.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "By Melody · ${songs.size} Songs",
                            fontSize = 12.sp,
                            color = MelodyTextSecondary
                        )
                    }
                }
            }
        }

        item {
            val context = LocalContext.current
            val downloadedSongs by MelodyDownloadManager.downloadedSongs.collectAsState()
            val downloadingIds by MelodyDownloadManager.downloadingIds.collectAsState()
            val allDownloaded = songs.isNotEmpty() && songs.all { s -> downloadedSongs.any { it.songId == s.id } }
            val anyDownloading = songs.any { s -> downloadingIds.contains(s.id) }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 12.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (songs.isNotEmpty()) {
                    OutlinedButton(
                        onClick = {
                            if (!allDownloaded && !anyDownloading) {
                                MelodyDownloadManager.downloadPlaylist(context, songs)
                            }
                        },
                        shape = RoundedCornerShape(50),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = Color(0xFF1A1A22),
                            contentColor = if (allDownloaded) MelodyPrimary else Color.White
                        )
                    ) {
                        if (anyDownloading) {
                            CircularProgressIndicator(modifier = Modifier.size(16.dp), color = MelodyPrimary, strokeWidth = 2.dp)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Downloading...", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        } else {
                            Icon(
                                imageVector = if (allDownloaded) Icons.Default.DownloadDone else Icons.Default.FileDownload,
                                contentDescription = "Download All Offline",
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(if (allDownloaded) "Saved Offline" else "Download All", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    FloatingActionButton(
                        onClick = { onSongClick(songs.first(), songs) },
                        containerColor = MelodyPrimary,
                        contentColor = MelodyOnPrimary,
                        shape = CircleShape,
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = "Play All", modifier = Modifier.size(30.dp))
                    }
                }
            }
        }

        if (isLoading) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(top = 40.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = MelodyPrimary)
                }
            }
        } else if (songs.isEmpty()) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(top = 40.dp), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Default.MusicNote, contentDescription = "Empty", tint = MelodyTextMuted, modifier = Modifier.size(48.dp))
                        Spacer(modifier = Modifier.height(12.dp))
                        Text("Playlist is empty", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                        Text("Add songs from anywhere in Melody", color = MelodyTextSecondary, fontSize = 13.sp)
                    }
                }
            }
        } else {
            val isCustomPlaylist = !isSystemPlaylist(playlist.id)
            items(songs, key = { it.id }) { song ->
                Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 3.dp)) {
                    SongListItem(
                        song = song,
                        onClick = { onSongClick(song, songs) },
                        trailingContent = if (isCustomPlaylist) {
                            {
                                IconButton(onClick = {
                                    coroutineScope.launch {
                                        try {
                                            ApiClient.apiService.removeSongFromPlaylist(playlist.id, song.id)
                                            loadSongs()
                                        } catch (e: Exception) {
                                            e.printStackTrace()
                                        }
                                    }
                                }) {
                                    Icon(Icons.Default.Close, contentDescription = "Remove", tint = MelodyTextSecondary)
                                }
                            }
                        } else null
                    )
                }
            }
        }
    }
}

@Composable
fun LikedSongsScreen(
    likedSongs: List<Song>,
    onBack: () -> Unit,
    onSongClick: (Song) -> Unit
) {
    BackHandler { onBack() }
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MelodyBg),
        contentPadding = PaddingValues(bottom = 180.dp)
    ) {
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(225.dp)
                    .background(Brush.verticalGradient(listOf(Color(0xFF1F1F29), Color(0xFF121218), MelodyBg)))
                    .statusBarsPadding()
                    .padding(18.dp)
            ) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .size(40.dp)
                        .background(Color(0x66000000), CircleShape)
                        .align(Alignment.TopStart)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                }

                Column(modifier = Modifier.align(Alignment.BottomStart)) {
                    Text(
                        text = "COLLECTION",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.2.sp,
                        color = MelodyPrimary
                    )
                    Text(
                        text = "Liked Songs",
                        fontSize = 30.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Text(
                        text = "${likedSongs.size} songs · Synced with your library",
                        fontSize = 13.sp,
                        color = MelodyTextSecondary
                    )
                }
            }
        }

        item {
            val context = LocalContext.current
            val downloadedSongs by MelodyDownloadManager.downloadedSongs.collectAsState()
            val downloadingIds by MelodyDownloadManager.downloadingIds.collectAsState()
            val allDownloaded = likedSongs.isNotEmpty() && likedSongs.all { s -> downloadedSongs.any { it.songId == s.id } }
            val anyDownloading = likedSongs.any { s -> downloadingIds.contains(s.id) }

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (likedSongs.isNotEmpty()) {
                    OutlinedButton(
                        onClick = {
                            if (!allDownloaded && !anyDownloading) {
                                MelodyDownloadManager.downloadPlaylist(context, likedSongs)
                            }
                        },
                        shape = RoundedCornerShape(50),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = Color(0xFF1A1A22),
                            contentColor = if (allDownloaded) MelodyPrimary else Color.White
                        )
                    ) {
                        if (anyDownloading) {
                            CircularProgressIndicator(modifier = Modifier.size(16.dp), color = MelodyPrimary, strokeWidth = 2.dp)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Downloading...", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        } else {
                            Icon(
                                imageVector = if (allDownloaded) Icons.Default.DownloadDone else Icons.Default.FileDownload,
                                contentDescription = "Download All Offline",
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(if (allDownloaded) "Saved Offline" else "Download All", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    FloatingActionButton(
                        onClick = { onSongClick(likedSongs.first()) },
                        containerColor = MelodyPrimary,
                        contentColor = MelodyOnPrimary,
                        shape = CircleShape,
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = "Play All", modifier = Modifier.size(30.dp))
                    }
                }
            }
        }

        if (likedSongs.isEmpty()) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(top = 48.dp), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Default.FavoriteBorder, contentDescription = "Empty", tint = MelodyTextMuted, modifier = Modifier.size(48.dp))
                        Spacer(modifier = Modifier.height(12.dp))
                        Text("No liked songs yet", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                        Text("Tap the heart icon on any track", color = MelodyTextSecondary, fontSize = 13.sp)
                    }
                }
            }
        } else {
            items(likedSongs, key = { it.id }) { song ->
                Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 3.dp)) {
                    SongListItem(song = song, onClick = { onSongClick(song) })
                }
            }
        }
    }
}

@Composable
fun DownloadedSongsScreen(
    downloaded: List<DownloadedSong>,
    onBack: () -> Unit,
    onSongClick: (Song) -> Unit
) {
    BackHandler { onBack() }
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MelodyBg),
        contentPadding = PaddingValues(bottom = 180.dp)
    ) {
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(225.dp)
                    .background(Brush.verticalGradient(listOf(Color(0xFF1F1F29), Color(0xFF121218), MelodyBg)))
                    .statusBarsPadding()
                    .padding(18.dp)
            ) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .size(40.dp)
                        .background(Color(0x66000000), CircleShape)
                        .align(Alignment.TopStart)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                }

                Column(modifier = Modifier.align(Alignment.BottomStart)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Default.DownloadDone, "Downloaded", tint = MelodyPrimary, modifier = Modifier.size(16.dp))
                        Text("OFFLINE STORAGE", color = MelodyPrimary, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.2.sp)
                    }
                    Text(text = "Downloaded Music", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    val totalMb = String.format("%.1f", MelodyDownloadManager.getTotalDownloadedBytes() / (1024.0 * 1024.0))
                    Text(
                        text = "${downloaded.size} songs ($totalMb MB) · Plays without internet",
                        fontSize = 13.sp,
                        color = MelodyTextSecondary
                    )
                }
            }
        }

        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 18.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.End
            ) {
                if (downloaded.isNotEmpty()) {
                    FloatingActionButton(
                        onClick = { onSongClick(downloaded.first().toSong()) },
                        containerColor = MelodyPrimary,
                        contentColor = MelodyOnPrimary,
                        shape = CircleShape,
                        modifier = Modifier.size(56.dp)
                    ) {
                        Icon(Icons.Default.PlayArrow, contentDescription = "Play All", modifier = Modifier.size(30.dp))
                    }
                }
            }
        }

        if (downloaded.isEmpty()) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(top = 48.dp), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Default.CloudDownload, contentDescription = "Empty", tint = MelodyTextMuted, modifier = Modifier.size(48.dp))
                        Spacer(modifier = Modifier.height(12.dp))
                        Text("No offline downloads yet", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                        Text("Tap download on any song to store locally", color = MelodyTextSecondary, fontSize = 13.sp)
                    }
                }
            }
        } else {
            items(downloaded, key = { it.songId }) { item ->
                val song = item.toSong()
                Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 3.dp)) {
                    SongListItem(song = song, onClick = { onSongClick(song) })
                }
            }
        }
    }
}
