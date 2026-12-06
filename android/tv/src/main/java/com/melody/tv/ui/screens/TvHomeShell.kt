package com.melody.tv.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.google.gson.Gson
import com.melody.tv.R
import com.melody.tv.data.*
import com.melody.tv.player.TvPlayerManager
import com.melody.tv.ui.components.TvFocusableCircleButton
import com.melody.tv.ui.components.TvFocusablePill
import com.melody.tv.ui.components.TvFocusableSurface
import com.melody.tv.ui.theme.*
import kotlinx.coroutines.launch

private enum class TvNavSection(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Default.Home),
    SEARCH("Search", Icons.Default.Search),
    PLAYLISTS("Mixes", Icons.Default.LibraryMusic),
    LIKED("Liked", Icons.Default.Favorite),
    SYNC("Sync", Icons.Default.VpnKey)
}

@Composable
fun TvHomeShell(
    songs: List<TvSong>,
    isLoading: Boolean,
    errorMessage: String?,
    onRefresh: () -> Unit
) {
    var activeSection by remember { mutableStateOf(TvNavSection.HOME) }
    var selectedPlaylist by remember { mutableStateOf<TvPlaylist?>(null) }
    var selectedArtist by remember { mutableStateOf<String?>(null) }
    var isCinemaPlayerOpen by remember { mutableStateOf(false) }
    var selectedLang by remember { mutableStateOf("All") }
    var searchQuery by remember { mutableStateOf("") }

    val currentSong by TvPlayerManager.currentSong.collectAsState()
    val isPlaying by TvPlayerManager.isPlaying.collectAsState()
    val progressMs by TvPlayerManager.progressMs.collectAsState()
    val durationMs by TvPlayerManager.durationMs.collectAsState()
    val likedIds by TvPlayerManager.likedSongIds.collectAsState()
    val currentUser by TvApiClient.currentUserFlow.collectAsState()

    val likedSongs = remember(songs, likedIds) { songs.filter { likedIds.contains(it.id) } }
    val playlistTracksMap = remember(songs) {
        PUBLIC_TV_PLAYLISTS.associate { pl -> pl.id to getTvPlaylistTracks(pl, songs) }
    }

    val filteredSongs = remember(songs, selectedLang) {
        when (selectedLang) {
            "All" -> songs
            "Phonk" -> songs.filter { it.language.equals("phonk", true) || it.album?.contains("phonk", true) == true || it.album?.contains("brazil", true) == true }
            "Slowed" -> songs.filter { it.title.contains("slowed", true) || it.title.contains("reverb", true) || it.album?.contains("slowed", true) == true }
            else -> songs.filter { it.language.equals(selectedLang, true) || it.album?.contains(selectedLang, true) == true }
        }
    }

    BackHandler(enabled = isCinemaPlayerOpen || selectedPlaylist != null || selectedArtist != null || activeSection != TvNavSection.HOME) {
        when {
            isCinemaPlayerOpen -> isCinemaPlayerOpen = false
            selectedPlaylist != null -> selectedPlaylist = null
            selectedArtist != null -> selectedArtist = null
            else -> activeSection = TvNavSection.HOME
        }
    }

    if (isCinemaPlayerOpen && currentSong != null) {
        TvCinemaPlayerScreen(onBack = { isCinemaPlayerOpen = false })
        return
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(TvBg)
    ) {
        // Subtle Melody Purple living-room radial glow
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.radialGradient(
                        colors = listOf(Color(0x40A855F7), Color(0x187E22CE), Color.Transparent),
                        center = Offset(220f, 120f),
                        radius = 900f
                    )
                )
        )

        Row(modifier = Modifier.fillMaxSize()) {
            // LEFT FROSTED NAVIGATION RAIL (10-Foot D-Pad Optimized)
            Column(
                modifier = Modifier
                    .width(104.dp)
                    .fillMaxHeight()
                    .background(Color(0xCC111119))
                    .border(1.dp, TvGlassBorder)
                    .padding(vertical = 24.dp, horizontal = 12.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.SpaceBetween
            ) {
                // Brand Emblem
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Image(
                        painter = painterResource(id = R.drawable.ic_melody_logo),
                        contentDescription = "Melody TV",
                        modifier = Modifier
                            .size(50.dp)
                            .clip(CircleShape)
                            .border(1.5.dp, TvPurple.copy(alpha = 0.6f), CircleShape),
                        contentScale = ContentScale.Crop
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("TV", color = TvPurpleLight, fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 1.5.sp)
                }

                // Navigation Destinations
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    TvNavSection.entries.forEach { section ->
                        val isSelected = activeSection == section && selectedPlaylist == null && selectedArtist == null
                        TvFocusableSurface(
                            onClick = {
                                activeSection = section
                                selectedPlaylist = null
                                selectedArtist = null
                            },
                            shape = RoundedCornerShape(18.dp),
                            containerColor = if (isSelected) TvPurple else Color.Transparent,
                            focusedColor = if (isSelected) TvPurpleDeep else TvCardFocused,
                            modifier = Modifier.size(72.dp, 58.dp)
                        ) { focused ->
                            Column(
                                modifier = Modifier.fillMaxSize(),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.Center
                            ) {
                                Icon(
                                    imageVector = section.icon,
                                    contentDescription = section.label,
                                    tint = if (isSelected || focused) Color.White else TvTextSecondary,
                                    modifier = Modifier.size(22.dp)
                                )
                                Spacer(modifier = Modifier.height(3.dp))
                                Text(
                                    text = section.label,
                                    color = if (isSelected || focused) Color.White else TvTextSecondary,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }
                    }
                }

                // Quick Jump to Cinema Now Playing
                TvFocusableCircleButton(
                    icon = Icons.Default.GraphicEq,
                    contentDescription = "Open Now Playing",
                    onClick = {
                        if (currentSong != null) isCinemaPlayerOpen = true
                        else if (songs.isNotEmpty()) {
                            TvPlayerManager.playSong(songs.first(), songs)
                            isCinemaPlayerOpen = true
                        }
                    },
                    size = 50.dp,
                    iconSize = 24.dp,
                    isPrimary = currentSong != null
                )
            }

            // MAIN STAGE CONTENT
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
            ) {
                val bottomPadding = if (currentSong != null) 96.dp else 28.dp

                when {
                    selectedPlaylist != null -> {
                        val pl = selectedPlaylist!!
                        val plTracks = playlistTracksMap[pl.id].orEmpty()
                        TvTrackCollectionView(
                            title = pl.name,
                            subtitle = pl.description ?: "Curated Mix · ${plTracks.size} Songs",
                            coverUrl = pl.coverUrl,
                            tracks = plTracks,
                            bottomPadding = bottomPadding,
                            onBack = { selectedPlaylist = null },
                            onPlayTrack = { s, q ->
                                TvPlayerManager.playSong(s, q)
                                isCinemaPlayerOpen = true
                            }
                        )
                    }

                    selectedArtist != null -> {
                        val artistName = selectedArtist!!
                        val artistInfo = TV_FEATURED_ARTISTS.find { it.name == artistName }
                        val artistTracks = remember(songs, artistName) {
                            songs.filter { isTvArtistMatch(it.artist, artistName) }
                        }
                        TvTrackCollectionView(
                            title = artistName,
                            subtitle = "${artistInfo?.tag ?: "Featured Artist"} · ${artistTracks.size} Songs",
                            coverUrl = artistInfo?.imageUrl,
                            tracks = artistTracks,
                            bottomPadding = bottomPadding,
                            onBack = { selectedArtist = null },
                            onPlayTrack = { s, q ->
                                TvPlayerManager.playSong(s, q)
                                isCinemaPlayerOpen = true
                            }
                        )
                    }

                    activeSection == TvNavSection.HOME -> {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            contentPadding = PaddingValues(start = 34.dp, end = 34.dp, top = 26.dp, bottom = bottomPadding),
                            verticalArrangement = Arrangement.spacedBy(24.dp)
                        ) {
                            // Top Greeting & Studio Hero Banner
                            item {
                                val firstName = currentUser?.firstName?.takeIf { it.isNotBlank() }
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text(
                                            text = if (firstName != null) "Welcome back, $firstName" else "Melody TV Studio",
                                            color = Color.White,
                                            fontSize = 30.sp,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            text = "${songs.size} lossless studio tracks · D-Pad remote ready",
                                            color = TvTextSecondary,
                                            fontSize = 14.sp
                                        )
                                    }

                                    TvFocusablePill(
                                        label = "Refresh",
                                        selected = false,
                                        onClick = onRefresh,
                                        leadingIcon = Icons.Default.Refresh
                                    )
                                }
                            }

                            // Hero Living-Room Featured Mix Card
                            item {
                                val heroMix = PUBLIC_TV_PLAYLISTS.first()
                                val heroTracks = playlistTracksMap[heroMix.id].orEmpty()
                                TvFocusableSurface(
                                    onClick = {
                                        if (heroTracks.isNotEmpty()) {
                                            TvPlayerManager.playSong(heroTracks.first(), heroTracks)
                                            isCinemaPlayerOpen = true
                                        } else {
                                            selectedPlaylist = heroMix
                                        }
                                    },
                                    shape = RoundedCornerShape(28.dp),
                                    containerColor = Color(0xFF1D1530),
                                    focusedColor = Color(0xFF2B1C47),
                                    scaleOnFocus = 1.02f,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(176.dp)
                                ) {
                                    Box(modifier = Modifier.fillMaxSize()) {
                                        AsyncImage(
                                            model = heroMix.coverUrl,
                                            contentDescription = heroMix.name,
                                            modifier = Modifier
                                                .align(Alignment.CenterEnd)
                                                .fillMaxHeight()
                                                .fillMaxWidth(0.45f),
                                            contentScale = ContentScale.Crop
                                        )
                                        Box(
                                            modifier = Modifier
                                                .fillMaxSize()
                                                .background(
                                                    Brush.horizontalGradient(
                                                        colors = listOf(Color(0xFF1D1530), Color(0xE81D1530), Color(0x331D1530))
                                                    )
                                                )
                                        )
                                        Column(
                                            modifier = Modifier
                                                .align(Alignment.CenterStart)
                                                .fillMaxWidth(0.62f)
                                                .padding(26.dp),
                                            verticalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            Text(
                                                text = "FEATURED MIX · LIVING ROOM",
                                                color = TvPurpleLight,
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                letterSpacing = 1.4.sp
                                            )
                                            Text(
                                                text = heroMix.name,
                                                color = Color.White,
                                                fontSize = 28.sp,
                                                fontWeight = FontWeight.Bold
                                            )
                                            Text(
                                                text = heroMix.description ?: "",
                                                color = TvTextSecondary,
                                                fontSize = 13.sp,
                                                maxLines = 2,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }
                            }

                            // Category Filter Pills
                            item {
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    items(listOf("All", "Telugu", "Hindi", "English", "Punjabi", "Phonk", "Slowed")) { lang ->
                                        TvFocusablePill(
                                            label = lang,
                                            selected = selectedLang == lang,
                                            onClick = { selectedLang = lang }
                                        )
                                    }
                                }
                            }

                            // Curated Mixes Horizontal Shelf
                            if (selectedLang == "All") {
                                item {
                                    Text("Curated Mixes", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                    Spacer(modifier = Modifier.height(12.dp))
                                    LazyRow(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                                        items(PUBLIC_TV_PLAYLISTS, key = { it.id }) { pl ->
                                            TvFocusableSurface(
                                                onClick = { selectedPlaylist = pl },
                                                shape = RoundedCornerShape(22.dp),
                                                modifier = Modifier.width(184.dp)
                                            ) {
                                                Column(modifier = Modifier.padding(12.dp)) {
                                                    AsyncImage(
                                                        model = pl.coverUrl,
                                                        contentDescription = pl.name,
                                                        modifier = Modifier
                                                            .size(160.dp)
                                                            .clip(RoundedCornerShape(14.dp)),
                                                        contentScale = ContentScale.Crop
                                                    )
                                                    Spacer(modifier = Modifier.height(10.dp))
                                                    Text(pl.name, color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                                    Text("${pl.totalSongs ?: 0} songs", color = TvTextSecondary, fontSize = 12.sp)
                                                }
                                            }
                                        }
                                    }
                                }

                                // Popular Artists Shelf
                                item {
                                    Text("Popular Artists", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                    Spacer(modifier = Modifier.height(12.dp))
                                    LazyRow(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                                        items(TV_FEATURED_ARTISTS) { artist ->
                                            TvFocusableSurface(
                                                onClick = { selectedArtist = artist.name },
                                                shape = RoundedCornerShape(22.dp),
                                                modifier = Modifier.width(142.dp)
                                            ) {
                                                Column(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .padding(14.dp),
                                                    horizontalAlignment = Alignment.CenterHorizontally
                                                ) {
                                                    AsyncImage(
                                                        model = artist.imageUrl,
                                                        contentDescription = artist.name,
                                                        modifier = Modifier
                                                            .size(86.dp)
                                                            .clip(CircleShape),
                                                        contentScale = ContentScale.Crop
                                                    )
                                                    Spacer(modifier = Modifier.height(10.dp))
                                                    Text(artist.name, color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                                    Text(artist.tag, color = TvTextSecondary, fontSize = 11.sp, maxLines = 1)
                                                }
                                            }
                                        }
                                    }
                                }
                            }

                            // 2-Column Living-Room Track Grid
                            item {
                                Text(
                                    text = if (selectedLang == "All") "Featured Tracks" else "$selectedLang Tracks (${filteredSongs.size})",
                                    color = Color.White,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }

                            if (filteredSongs.isEmpty()) {
                                item {
                                    Box(modifier = Modifier.fillMaxWidth().padding(vertical = 40.dp), contentAlignment = Alignment.Center) {
                                        if (isLoading) {
                                            CircularProgressIndicator(color = TvPurple)
                                        } else {
                                            Text(errorMessage ?: "No tracks matched.", color = TvTextSecondary, fontSize = 15.sp)
                                        }
                                    }
                                }
                            } else {
                                val pairs = filteredSongs.take(40).chunked(2)
                                itemsIndexed(pairs) { _, rowPair ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                                    ) {
                                        rowPair.forEach { song ->
                                            TvTrackTile(
                                                song = song,
                                                isCurrent = currentSong?.id == song.id,
                                                onClick = {
                                                    TvPlayerManager.playSong(song, filteredSongs)
                                                    isCinemaPlayerOpen = true
                                                },
                                                modifier = Modifier.weight(1f)
                                            )
                                        }
                                        if (rowPair.size == 1) Spacer(modifier = Modifier.weight(1f))
                                    }
                                }
                            }
                        }
                    }

                    activeSection == TvNavSection.SEARCH -> {
                        val results = remember(songs, searchQuery) {
                            if (searchQuery.isBlank()) songs.take(24)
                            else {
                                val q = searchQuery.trim().lowercase()
                                songs.filter {
                                    it.title.lowercase().contains(q) ||
                                        it.artist.lowercase().contains(q) ||
                                        (it.album?.lowercase()?.contains(q) == true) ||
                                        (it.language?.lowercase()?.contains(q) == true)
                                }
                            }
                        }
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            contentPadding = PaddingValues(start = 34.dp, end = 34.dp, top = 26.dp, bottom = bottomPadding),
                            verticalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            item {
                                Text("Search Catalog", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                                Spacer(modifier = Modifier.height(12.dp))
                                OutlinedTextField(
                                    value = searchQuery,
                                    onValueChange = { searchQuery = it },
                                    placeholder = { Text("Type song, artist, Telugu, Hindi, Phonk...", color = TvTextMuted) },
                                    singleLine = true,
                                    shape = RoundedCornerShape(50),
                                    colors = OutlinedTextFieldDefaults.colors(
                                        focusedContainerColor = TvCard,
                                        unfocusedContainerColor = TvSurface,
                                        focusedBorderColor = TvPurpleLight,
                                        unfocusedBorderColor = TvGlassBorder,
                                        focusedTextColor = Color.White,
                                        unfocusedTextColor = Color.White
                                    ),
                                    modifier = Modifier.fillMaxWidth(0.7f)
                                )
                                Spacer(modifier = Modifier.height(14.dp))
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    items(listOf("Telugu", "Hindi", "The Weeknd", "Phonk", "Slowed", "Sidhu Moose Wala", "Motivation", "Lana Del Rey")) { tag ->
                                        TvFocusablePill(
                                            label = tag,
                                            selected = searchQuery.equals(tag, true),
                                            onClick = { searchQuery = if (searchQuery.equals(tag, true)) "" else tag }
                                        )
                                    }
                                }
                            }

                            val pairs = results.take(40).chunked(2)
                            itemsIndexed(pairs) { _, rowPair ->
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                                    rowPair.forEach { song ->
                                        TvTrackTile(
                                            song = song,
                                            isCurrent = currentSong?.id == song.id,
                                            onClick = {
                                                TvPlayerManager.playSong(song, results)
                                                isCinemaPlayerOpen = true
                                            },
                                            modifier = Modifier.weight(1f)
                                        )
                                    }
                                    if (rowPair.size == 1) Spacer(modifier = Modifier.weight(1f))
                                }
                            }
                        }
                    }

                    activeSection == TvNavSection.PLAYLISTS -> {
                        LazyColumn(
                            modifier = Modifier.fillMaxSize(),
                            contentPadding = PaddingValues(start = 34.dp, end = 34.dp, top = 26.dp, bottom = bottomPadding),
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            item {
                                Text("Curated Mixes & Playlists", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                            }
                            val rows = PUBLIC_TV_PLAYLISTS.chunked(3)
                            itemsIndexed(rows) { _, row ->
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                                    row.forEach { pl ->
                                        TvFocusableSurface(
                                            onClick = { selectedPlaylist = pl },
                                            shape = RoundedCornerShape(22.dp),
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(14.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                AsyncImage(
                                                    model = pl.coverUrl,
                                                    contentDescription = pl.name,
                                                    modifier = Modifier
                                                        .size(66.dp)
                                                        .clip(RoundedCornerShape(14.dp)),
                                                    contentScale = ContentScale.Crop
                                                )
                                                Spacer(modifier = Modifier.width(14.dp))
                                                Column(modifier = Modifier.weight(1f)) {
                                                    Text(pl.name, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                                    Text("${pl.totalSongs ?: 0} songs", color = TvTextSecondary, fontSize = 12.sp)
                                                }
                                            }
                                        }
                                    }
                                    repeat(3 - row.size) { Spacer(modifier = Modifier.weight(1f)) }
                                }
                            }
                        }
                    }

                    activeSection == TvNavSection.LIKED -> {
                        TvTrackCollectionView(
                            title = "Liked Songs",
                            subtitle = "${likedSongs.size} saved tracks synced with Melody Cloud",
                            coverUrl = null,
                            tracks = likedSongs,
                            bottomPadding = bottomPadding,
                            onBack = { activeSection = TvNavSection.HOME },
                            onPlayTrack = { s, q ->
                                TvPlayerManager.playSong(s, q)
                                isCinemaPlayerOpen = true
                            }
                        )
                    }

                    activeSection == TvNavSection.SYNC -> {
                        TvSyncAccountView(currentUser = currentUser, onSignedIn = {
                            TvPlayerManager.refreshFavourites()
                            onRefresh()
                        })
                    }
                }

                // PERSISTENT BOTTOM TV MINI-BAR (Tap OK to jump to Cinema Player with Live Lyrics!)
                if (currentSong != null) {
                    val song = currentSong!!
                    val pct = if (durationMs > 0L) (progressMs.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f) else 0f
                    Box(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            .padding(horizontal = 32.dp, vertical = 14.dp)
                    ) {
                        TvFocusableSurface(
                            onClick = { isCinemaPlayerOpen = true },
                            shape = RoundedCornerShape(50),
                            containerColor = Color(0xF0181824),
                            focusedColor = Color(0xF5261B3A),
                            scaleOnFocus = 1.015f,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.fillMaxWidth()) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 16.dp, vertical = 10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        modifier = Modifier.weight(1f)
                                    ) {
                                        AsyncImage(
                                            model = song.getFullCoverUrl(),
                                            contentDescription = song.title,
                                            modifier = Modifier
                                                .size(44.dp)
                                                .clip(CircleShape)
                                                .border(1.dp, TvPurple.copy(alpha = 0.6f), CircleShape),
                                            contentScale = ContentScale.Crop
                                        )
                                        Spacer(modifier = Modifier.width(12.dp))
                                        Column {
                                            Text(song.title, color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                            Text("${song.artist} · Press OK for Cinema Lyrics", color = TvPurpleLight, fontSize = 12.sp, maxLines = 1)
                                        }
                                    }

                                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                                        TvFocusableCircleButton(
                                            icon = if (isPlaying) Icons.Default.Pause else Icons.Default.PlayArrow,
                                            contentDescription = "Play/Pause",
                                            onClick = { TvPlayerManager.togglePlay() },
                                            size = 42.dp,
                                            iconSize = 22.dp,
                                            isPrimary = true
                                        )
                                        TvFocusableCircleButton(
                                            icon = Icons.Default.SkipNext,
                                            contentDescription = "Next",
                                            onClick = { TvPlayerManager.next() },
                                            size = 40.dp,
                                            iconSize = 20.dp
                                        )
                                    }
                                }

                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 24.dp)
                                        .height(3.dp)
                                        .clip(RoundedCornerShape(99.dp))
                                        .background(Color(0x22FFFFFF))
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .fillMaxWidth(pct)
                                            .fillMaxHeight()
                                            .background(TvPurple)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun TvTrackTile(
    song: TvSong,
    isCurrent: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    TvFocusableSurface(
        onClick = onClick,
        shape = RoundedCornerShape(18.dp),
        containerColor = if (isCurrent) Color(0xFF241A36) else TvCard,
        modifier = modifier
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            AsyncImage(
                model = song.getFullCoverUrl(),
                contentDescription = song.title,
                modifier = Modifier
                    .size(54.dp)
                    .clip(RoundedCornerShape(12.dp)),
                contentScale = ContentScale.Crop
            )
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = song.title,
                    color = if (isCurrent) TvPurpleLight else Color.White,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = "${song.artist} · ${song.getFormattedDuration()}",
                    color = TvTextSecondary,
                    fontSize = 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(if (isCurrent) TvPurple else Color(0xFF242432)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (isCurrent) Icons.Default.GraphicEq else Icons.Default.PlayArrow,
                    contentDescription = "Play",
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
    }
}

@Composable
private fun TvTrackCollectionView(
    title: String,
    subtitle: String,
    coverUrl: String?,
    tracks: List<TvSong>,
    bottomPadding: androidx.compose.ui.unit.Dp,
    onBack: () -> Unit,
    onPlayTrack: (TvSong, List<TvSong>) -> Unit
) {
    val currentSong by TvPlayerManager.currentSong.collectAsState()
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 34.dp, end = 34.dp, top = 26.dp, bottom = bottomPadding),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                TvFocusableCircleButton(
                    icon = Icons.AutoMirrored.Filled.ArrowBack,
                    contentDescription = "Back",
                    onClick = onBack,
                    size = 46.dp,
                    iconSize = 22.dp
                )
                if (!coverUrl.isNullOrBlank()) {
                    AsyncImage(
                        model = coverUrl,
                        contentDescription = title,
                        modifier = Modifier
                            .size(84.dp)
                            .clip(RoundedCornerShape(18.dp)),
                        contentScale = ContentScale.Crop
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(title, color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                    Text(subtitle, color = TvTextSecondary, fontSize = 13.sp, maxLines = 2)
                }
                if (tracks.isNotEmpty()) {
                    TvFocusablePill(
                        label = "Play All",
                        selected = true,
                        onClick = { onPlayTrack(tracks.first(), tracks) },
                        leadingIcon = Icons.Default.PlayArrow
                    )
                }
            }
        }

        if (tracks.isEmpty()) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(vertical = 48.dp), contentAlignment = Alignment.Center) {
                    Text("No songs here yet.", color = TvTextSecondary, fontSize = 15.sp)
                }
            }
        } else {
            val pairs = tracks.chunked(2)
            itemsIndexed(pairs) { _, rowPair ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    rowPair.forEach { song ->
                        TvTrackTile(
                            song = song,
                            isCurrent = currentSong?.id == song.id,
                            onClick = { onPlayTrack(song, tracks) },
                            modifier = Modifier.weight(1f)
                        )
                    }
                    if (rowPair.size == 1) Spacer(modifier = Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun TvSyncAccountView(
    currentUser: TvUserProfile?,
    onSignedIn: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var keyInput by remember { mutableStateOf("") }
    var statusMsg by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(44.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text("Melody Cloud Sync", color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = if (currentUser != null) {
                "Signed in as ${currentUser.firstName} ${currentUser.surname} (${currentUser.formattedKey})"
            } else {
                "Enter your 12-character Melody sync key to sync Liked Songs and Playlists on your TV."
            },
            color = TvTextSecondary,
            fontSize = 15.sp
        )
        Spacer(modifier = Modifier.height(22.dp))

        if (currentUser != null) {
            TvFocusablePill(
                label = "Sign Out on TV",
                selected = false,
                onClick = {
                    TvApiClient.clearSession(context)
                    statusMsg = "Signed out on this TV."
                },
                leadingIcon = Icons.AutoMirrored.Filled.Logout
            )
        } else {
            OutlinedTextField(
                value = keyInput,
                onValueChange = { keyInput = it.uppercase() },
                placeholder = { Text("RAHS-HA98-7654", color = TvTextMuted) },
                singleLine = true,
                shape = RoundedCornerShape(18.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = TvCard,
                    unfocusedContainerColor = TvSurface,
                    focusedBorderColor = TvPurpleLight,
                    unfocusedBorderColor = TvGlassBorder,
                    focusedTextColor = Color.White,
                    unfocusedTextColor = Color.White
                ),
                modifier = Modifier.width(360.dp)
            )
            Spacer(modifier = Modifier.height(14.dp))
            TvFocusablePill(
                label = if (loading) "Syncing..." else "Sign In & Sync TV",
                selected = true,
                onClick = {
                    if (keyInput.isBlank() || loading) return@TvFocusablePill
                    loading = true
                    statusMsg = ""
                    scope.launch {
                        try {
                            val res = TvApiClient.service.activateKey(
                                mapOf(
                                    "key" to keyInput.trim(),
                                    "device_id" to TvApiClient.deviceId,
                                    "device_name" to "Melody Smart TV"
                                )
                            )
                            if (res.isSuccessful && res.body()?.get("success") == true) {
                                val token = res.body()?.get("token") as? String
                                val userMap = res.body()?.get("user") as? Map<*, *>
                                val profile = userMap?.let {
                                    Gson().fromJson(Gson().toJson(it), TvUserProfile::class.java)
                                }
                                if (token != null) TvApiClient.saveSession(context, token, profile)
                                statusMsg = "TV synced successfully!"
                                onSignedIn()
                            } else {
                                statusMsg = (res.body()?.get("message") as? String) ?: "Invalid key"
                            }
                        } catch (e: Exception) {
                            statusMsg = e.message ?: "Network error"
                        } finally {
                            loading = false
                        }
                    }
                },
                leadingIcon = Icons.Default.VpnKey
            )
        }

        if (statusMsg.isNotEmpty()) {
            Spacer(modifier = Modifier.height(14.dp))
            Text(statusMsg, color = TvPurpleLight, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
        }

        Spacer(modifier = Modifier.height(32.dp))
        Text("Melody TV v1.0.0 · Standalone Android TV & Google TV Edition", color = TvTextMuted, fontSize = 12.sp)
    }
}
