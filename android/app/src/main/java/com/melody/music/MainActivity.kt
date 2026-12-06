package com.melody.music

import android.content.ComponentName
import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.LibraryMusic
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.google.common.util.concurrent.ListenableFuture
import com.google.common.util.concurrent.MoreExecutors
import com.melody.music.ads.MelodyLaunchAdManager
import com.melody.music.data.api.ApiClient
import com.melody.music.data.model.Playlist
import com.melody.music.data.model.Song
import com.melody.music.player.MelodyPlaybackService
import com.melody.music.player.MelodyPlayerManager
import com.melody.music.ui.components.ActivationDialog
import com.melody.music.ui.components.FullPlayerSheet
import com.melody.music.ui.components.MiniPlayerBar
import com.melody.music.ui.screens.ArtistScreen
import com.melody.music.ui.screens.CustomPlaylistScreen
import com.melody.music.ui.screens.HomeScreen
import com.melody.music.ui.screens.LibraryScreen
import com.melody.music.ui.screens.LikedSongsScreen
import com.melody.music.ui.screens.ProfileScreen
import com.melody.music.ui.screens.SearchScreen
import com.melody.music.ui.theme.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private var controllerFuture: ListenableFuture<MediaController>? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        // Initialize persistent API, Offline Storage & Device ID session
        ApiClient.init(applicationContext)
        com.melody.music.data.download.MelodyDownloadManager.init(applicationContext)
        MelodyPlayerManager.refreshFavourites()

        // 1 Launch Ad on App Open (capped to 1 per 2-4 hours, pure mobile app)
        MelodyLaunchAdManager.init(applicationContext)
        MelodyLaunchAdManager.showLaunchAdIfFirstOpen(this)

        setContent {
            MaterialTheme(colorScheme = MelodyColorScheme) {
                MelodyApp()
            }
        }
    }

    override fun onStart() {
        super.onStart()
        try {
            val sessionToken = SessionToken(this, ComponentName(this, MelodyPlaybackService::class.java))
            val future = MediaController.Builder(this, sessionToken).buildAsync()
            future.addListener({
                try {
                    future.get()
                } catch (_: Exception) {}
            }, MoreExecutors.directExecutor())
            controllerFuture = future
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    override fun onStop() {
        controllerFuture?.let { MediaController.releaseFuture(it) }
        controllerFuture = null
        super.onStop()
    }

    override fun onKeyDown(keyCode: Int, event: android.view.KeyEvent?): Boolean {
        return when (keyCode) {
            android.view.KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE,
            android.view.KeyEvent.KEYCODE_HEADSETHOOK -> {
                MelodyPlayerManager.togglePlay()
                true
            }
            android.view.KeyEvent.KEYCODE_MEDIA_PLAY -> {
                if (MelodyPlayerManager.isPlaying.value.not()) MelodyPlayerManager.togglePlay()
                true
            }
            android.view.KeyEvent.KEYCODE_MEDIA_PAUSE -> {
                if (MelodyPlayerManager.isPlaying.value) MelodyPlayerManager.togglePlay()
                true
            }
            android.view.KeyEvent.KEYCODE_MEDIA_NEXT -> {
                MelodyPlayerManager.next()
                true
            }
            android.view.KeyEvent.KEYCODE_MEDIA_PREVIOUS -> {
                MelodyPlayerManager.prev()
                true
            }
            android.view.KeyEvent.KEYCODE_MEDIA_FAST_FORWARD -> {
                val current = MelodyPlayerManager.progressMs.value
                val dur = MelodyPlayerManager.durationMs.value
                MelodyPlayerManager.seekTo((current + 10000).coerceAtMost(dur))
                true
            }
            android.view.KeyEvent.KEYCODE_MEDIA_REWIND -> {
                val current = MelodyPlayerManager.progressMs.value
                MelodyPlayerManager.seekTo((current - 10000).coerceAtLeast(0L))
                true
            }
            else -> super.onKeyDown(keyCode, event)
        }
    }

    override fun onDestroy() {
        controllerFuture?.let { MediaController.releaseFuture(it) }
        controllerFuture = null
        super.onDestroy()
    }
}

@Composable
fun MelodyApp() {
    // 0 = Home, 1 = Search, 2 = My Music (Library), 3 = Liked Songs, 4 = Profile
    var selectedTab by remember { mutableIntStateOf(0) }
    var selectedArtist by remember { mutableStateOf<String?>(null) }
    var selectedPlaylist by remember { mutableStateOf<Playlist?>(null) }
    var songs by remember { mutableStateOf<List<Song>>(emptyList()) }
    var isLoadingCatalog by remember { mutableStateOf(true) }
    var catalogError by remember { mutableStateOf<String?>(null) }
    var isFullPlayerVisible by remember { mutableStateOf(false) }
    var isActivationDialogOpen by remember { mutableStateOf(false) }

    val currentSong by MelodyPlayerManager.currentSong.collectAsState()
    val isPlaying by MelodyPlayerManager.isPlaying.collectAsState()
    val progressMs by MelodyPlayerManager.progressMs.collectAsState()
    val durationMs by MelodyPlayerManager.durationMs.collectAsState()
    val likedSongIds by MelodyPlayerManager.likedSongIds.collectAsState()

    val likedSongs = remember(likedSongIds, songs) {
        songs.filter { likedSongIds.contains(it.id) }
    }

    val scope = rememberCoroutineScope()
    val context = androidx.compose.ui.platform.LocalContext.current

    fun loadCatalog() {
        scope.launch {
            isLoadingCatalog = true
            catalogError = null

            val prefs = context.getSharedPreferences("melody_catalog_cache", Context.MODE_PRIVATE)
            val cachedJson = prefs.getString("songs_json", null)
            if (!cachedJson.isNullOrBlank() && songs.isEmpty()) {
                try {
                    val listType = object : com.google.gson.reflect.TypeToken<List<Song>>() {}.type
                    val cached: List<Song> = com.google.gson.Gson().fromJson(cachedJson, listType)
                    if (cached.isNotEmpty()) {
                        songs = cached
                    }
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
            if (songs.isEmpty()) {
                val offline = com.melody.music.data.download.MelodyDownloadManager.downloadedSongs.value
                if (offline.isNotEmpty()) {
                    songs = offline.map { it.toSong() }
                }
            }

            try {
                var firstPage = kotlinx.coroutines.withContext(Dispatchers.IO) {
                    ApiClient.getSongsResilient(limit = 100, offset = 0)
                }
                if (firstPage == null) {
                    kotlinx.coroutines.delay(1500)
                    firstPage = kotlinx.coroutines.withContext(Dispatchers.IO) {
                        ApiClient.getSongsResilient(limit = 100, offset = 0)
                    }
                }

                if (firstPage != null && firstPage.success && firstPage.data.isNotEmpty()) {
                    val seenIds = mutableSetOf<Long>()
                    val initial = mutableListOf<Song>()
                    for (song in firstPage.data) {
                        if (seenIds.add(song.id)) initial.add(song)
                    }
                    if (songs.size < initial.size) {
                        songs = initial
                    }
                    isLoadingCatalog = false

                    val targetTotal = firstPage.total.coerceAtLeast(initial.size).coerceAtMost(2000)
                    val remainingOffsets = (100 until targetTotal step 100).toList()
                    val allFetched = initial.toMutableList()

                    if (remainingOffsets.isNotEmpty()) {
                        val deferredList = remainingOffsets.map { offset ->
                            async(Dispatchers.IO) {
                                ApiClient.getSongsResilient(limit = 100, offset = offset)
                            }
                        }
                        val responses = deferredList.awaitAll()
                        for (resp in responses) {
                            if (resp != null && resp.success) {
                                for (song in resp.data) {
                                    if (seenIds.add(song.id)) {
                                        allFetched.add(song)
                                    }
                                }
                            }
                        }
                    }

                    songs = allFetched
                    try {
                        val json = com.google.gson.Gson().toJson(allFetched)
                        prefs.edit().putString("songs_json", json).apply()
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                } else {
                    if (songs.isEmpty()) {
                        catalogError = "Couldn't reach Melody Cloud. Check your internet and tap Retry."
                    }
                }
            } catch (e: Exception) {
                e.printStackTrace()
                if (songs.isEmpty()) {
                    catalogError = "Network error (${e.javaClass.simpleName}). Tap Retry."
                }
            } finally {
                isLoadingCatalog = false
            }
        }
    }

    LaunchedEffect(Unit) {
        loadCatalog()
    }

    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
        val launcher = androidx.activity.compose.rememberLauncherForActivityResult(
            androidx.activity.result.contract.ActivityResultContracts.RequestPermission()
        ) { }
        LaunchedEffect(Unit) {
            launcher.launch(android.Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    LaunchedEffect(currentSong, isPlaying) {
        com.melody.music.widget.MelodyAppWidgetProvider.updateAllWidgets(context, currentSong, isPlaying)
    }

    // Hardware back navigation
    BackHandler(enabled = isFullPlayerVisible || selectedArtist != null || selectedPlaylist != null || selectedTab != 0) {
        when {
            isFullPlayerVisible -> isFullPlayerVisible = false
            selectedArtist != null -> selectedArtist = null
            selectedPlaylist != null -> selectedPlaylist = null
            selectedTab != 0 -> selectedTab = 0
        }
    }

    // Root 3-Layer Editorial Box:
    // Layer 1: Full-bleed scrollable screen content (scrolls smoothly behind the floating bottom dock)
    // Layer 2: Floating Mini-Player + Floating Pill Bottom Dock with Acid-Lime active circle
    // Layer 3: True 100% edge-to-edge FullPlayerSheet overlay (no bottom bar bleed-through!)
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MelodyBg)
    ) {
        // LAYER 1: Active Screen
        Box(modifier = Modifier.fillMaxSize()) {
            when {
                selectedArtist != null -> {
                    ArtistScreen(
                        artistName = selectedArtist!!,
                        songs = songs,
                        onBack = { selectedArtist = null },
                        onSongClick = { song, queue ->
                            MelodyPlayerManager.playSong(song, queue)
                        }
                    )
                }
                selectedPlaylist != null -> {
                    CustomPlaylistScreen(
                        playlist = selectedPlaylist!!,
                        allSongs = songs,
                        onBack = { selectedPlaylist = null },
                        onSongClick = { song, queue ->
                            MelodyPlayerManager.playSong(song, queue)
                        },
                        onPlaylistDeleted = { selectedPlaylist = null }
                    )
                }
                else -> {
                    when (selectedTab) {
                        0 -> HomeScreen(
                            songs = songs,
                            onSongClick = { song, queue ->
                                MelodyPlayerManager.playSong(song, queue)
                            },
                            onArtistClick = { artistName ->
                                selectedArtist = artistName
                            },
                            onPlaylistClick = { playlist ->
                                selectedPlaylist = playlist
                            },
                            onOpenSearch = {
                                selectedTab = 1
                            },
                            onOpenLiked = {
                                selectedTab = 3
                            },
                            onOpenLibrary = {
                                selectedTab = 2
                            },
                            onRefresh = { loadCatalog() },
                            isLoading = isLoadingCatalog,
                            errorMessage = catalogError
                        )
                        1 -> SearchScreen(
                            songs = songs,
                            onSongClick = { song, queue ->
                                MelodyPlayerManager.playSong(song, queue)
                            },
                            onArtistClick = { artistName ->
                                selectedArtist = artistName
                            }
                        )
                        2 -> LibraryScreen(
                            songs = songs,
                            onSongClick = { song, queue ->
                                MelodyPlayerManager.playSong(song, queue)
                            },
                            onArtistClick = { artistName ->
                                selectedArtist = artistName
                            },
                            onBackHome = {
                                selectedTab = 0
                            }
                        )
                        3 -> LikedSongsScreen(
                            likedSongs = likedSongs,
                            onBack = { selectedTab = 0 },
                            onSongClick = { song ->
                                MelodyPlayerManager.playSong(song, likedSongs)
                            }
                        )
                        4 -> ProfileScreen(
                            onOpenActivation = { isActivationDialogOpen = true }
                        )
                    }
                }
            }
        }

        // LAYER 2: Floating Mini-Player + Floating Pill Bottom Dock (Exact Reference Mockup)
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(Color.Transparent, Color(0xCC0B0B0F), Color(0xF20B0B0F))
                    )
                )
                .navigationBarsPadding()
                .padding(bottom = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            if (currentSong != null) {
                MiniPlayerBar(
                    song = currentSong,
                    isPlaying = isPlaying,
                    progressMs = progressMs,
                    durationMs = durationMs,
                    onTogglePlay = { MelodyPlayerManager.togglePlay() },
                    onClick = { isFullPlayerVisible = true }
                )
                Spacer(modifier = Modifier.height(6.dp))
            }

            // Floating Frosted Dark Pill Dock with Solid Melody Purple Active Circle
            val dockShape = RoundedCornerShape(50)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp)
                    .clip(dockShape)
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(Color(0xF01F1F29), Color(0xF813131B))
                        )
                    )
                    .border(
                        width = 1.dp,
                        brush = Brush.verticalGradient(
                            colors = listOf(MelodyGlassHighlight, MelodyGlassBorder)
                        ),
                        shape = dockShape
                    )
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                val navItems = listOf(
                    Triple(0, "Home", Icons.Default.Home),
                    Triple(1, "Search", Icons.Default.Search),
                    Triple(2, "My Music", Icons.Default.LibraryMusic),
                    Triple(3, "Liked", if (selectedTab == 3) Icons.Default.Favorite else Icons.Default.FavoriteBorder),
                    Triple(4, "Account", Icons.Default.Person)
                )

                navItems.forEach { (index, label, icon) ->
                    val isSelected = selectedTab == index && selectedArtist == null && selectedPlaylist == null
                    Box(
                        modifier = Modifier
                            .size(46.dp)
                            .clip(CircleShape)
                            .background(if (isSelected) MelodyPrimary else Color.Transparent)
                            .clickable {
                                selectedTab = index
                                selectedArtist = null
                                selectedPlaylist = null
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = label,
                            tint = if (isSelected) MelodyOnPrimary else Color(0xAAFFFFFF),
                            modifier = Modifier.size(22.dp)
                        )
                    }
                }
            }
        }

        // LAYER 3: Smooth Animated Full-Screen Edge-to-Edge Now Playing Sheet Overlay
        AnimatedVisibility(
            visible = isFullPlayerVisible && currentSong != null,
            enter = slideInVertically(initialOffsetY = { it / 4 }, animationSpec = tween(260)) + fadeIn(tween(220)),
            exit = slideOutVertically(targetOffsetY = { it / 4 }, animationSpec = tween(220)) + fadeOut(tween(180))
        ) {
            if (currentSong != null) {
                FullPlayerSheet(
                    song = currentSong,
                    isPlaying = isPlaying,
                    progressMs = progressMs,
                    durationMs = durationMs,
                    onTogglePlay = { MelodyPlayerManager.togglePlay() },
                    onNext = { MelodyPlayerManager.next() },
                    onPrev = { MelodyPlayerManager.prev() },
                    onSeekTo = { pos -> MelodyPlayerManager.seekTo(pos) },
                    onDismiss = { isFullPlayerVisible = false }
                )
            }
        }
    }

    // Cloud Sync Activation Dialog
    ActivationDialog(
        isOpen = isActivationDialogOpen,
        onDismiss = { isActivationDialogOpen = false },
        onActivated = {
            loadCatalog()
            MelodyPlayerManager.refreshFavourites()
        }
    )
}
