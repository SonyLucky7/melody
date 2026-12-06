package com.melody.music.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.melody.music.data.model.Song
import com.melody.music.ui.theme.*

data class BrowseCategory(
    val title: String,
    val query: String,
    val subtitle: String,
    val color: Color,
    val sampleImage: String
)

// Real catalog categories that ALWAYS match live Melody songs
val REAL_BROWSE_CATEGORIES = listOf(
    BrowseCategory("Telugu", "Telugu", "A Telugu & South hits", Color(0xFF1D1A28), "https://mosaic.scdn.co/640/ab67616d00001e02455b426149833ff977f81656ab67616d00001e027e23cd1ca5abcf039d176f08ab67616d00001e027fe12eefb56610912fa8f9b4ab67616d00001e0284351604b643064b97982db5"),
    BrowseCategory("Hindi", "Hindi", "A Hindi & Bollywood", Color(0xFF231A22), "https://mosaic.scdn.co/640/ab67616d00001e0209da21afe2776c8de40a80c5ab67616d00001e027037561f1e7a2c5ff3cd0a38ab67616d00001e028cc367c22cb50f8e2d0f9777ab67616d00001e02d54393280e88a142bf31265f"),
    BrowseCategory("English", "English", "Global Pop & R&B", Color(0xFF191D26), "https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg"),
    BrowseCategory("Punjabi", "Punjabi", "Sidhu & Honey Singh", Color(0xFF211E1A), "https://melody-chi-nine.vercel.app/covers/desi-295-mvs26s80.jpg"),
    BrowseCategory("Phonk", "Phonk", "Brazil & Drift Phonk", Color(0xFF1B1B24), "https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23"),
    BrowseCategory("Slowed", "Slowed", "Late Night Reverb", Color(0xFF181C22), "https://melody-chi-nine.vercel.app/covers/weeknd-song-7.jpg"),
    BrowseCategory("Motivation", "Motivation", "Gym & Workout Energy", Color(0xFF1E211A), "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=70"),
    BrowseCategory("The Weeknd", "The Weeknd", "After Hours & Starboy", Color(0xFF201A26), "https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg")
)

@Composable
fun SearchScreen(
    songs: List<Song>,
    onSongClick: (Song, List<Song>) -> Unit,
    onArtistClick: (String) -> Unit = {},
    modifier: Modifier = Modifier
) {
    var searchQuery by remember { mutableStateOf("") }

    val matchedArtists = remember(searchQuery) {
        if (searchQuery.isBlank()) emptyList()
        else {
            val q = searchQuery.trim().lowercase()
            ARTIST_PROFILES.values.filter { it.name.lowercase().contains(q) }
        }
    }

    val searchResults = remember(searchQuery, songs) {
        if (searchQuery.isBlank()) emptyList()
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

    Column(
        modifier = modifier
            .fillMaxSize()
            .background(MelodyBg)
            .statusBarsPadding()
            .padding(horizontal = 18.dp)
    ) {
        Spacer(modifier = Modifier.height(16.dp))

        Text(
            text = "Search",
            fontSize = 28.sp,
            fontWeight = FontWeight.Bold,
            color = Color.White,
            letterSpacing = (-0.5).sp
        )

        Spacer(modifier = Modifier.height(14.dp))

        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = {
                Text(
                    text = "Songs, artists, Telugu, Hindi, Phonk...",
                    color = MelodyTextMuted,
                    fontSize = 14.sp
                )
            },
            leadingIcon = {
                Icon(
                    Icons.Default.Search,
                    contentDescription = "Search",
                    tint = MelodyPrimary
                )
            },
            trailingIcon = {
                if (searchQuery.isNotEmpty()) {
                    IconButton(onClick = { searchQuery = "" }) {
                        Icon(
                            Icons.Default.Clear,
                            contentDescription = "Clear",
                            tint = Color.White
                        )
                    }
                }
            },
            singleLine = true,
            shape = RoundedCornerShape(50),
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = Color(0xFF1A1A22),
                unfocusedContainerColor = Color(0xFF16161D),
                focusedBorderColor = MelodyPrimary.copy(alpha = 0.6f),
                unfocusedBorderColor = MelodyGlassBorder,
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White
            ),
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(modifier = Modifier.height(20.dp))

        if (searchQuery.isBlank()) {
            Text(
                text = "Browse catalog",
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White,
                modifier = Modifier.padding(bottom = 12.dp)
            )

            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                contentPadding = PaddingValues(bottom = 180.dp)
            ) {
                items(REAL_BROWSE_CATEGORIES) { category ->
                    BrowseCategoryCard(
                        category = category,
                        onClick = { searchQuery = category.query }
                    )
                }
            }
        } else {
            LazyColumn(
                contentPadding = PaddingValues(bottom = 180.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                if (matchedArtists.isNotEmpty()) {
                    item {
                        Text(
                            text = "Artists",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White,
                            modifier = Modifier.padding(vertical = 4.dp)
                        )
                    }
                    items(matchedArtists) { artist ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(18.dp))
                                .background(MelodyCard)
                                .border(0.75.dp, MelodyGlassBorder, RoundedCornerShape(18.dp))
                                .clickable { onArtistClick(artist.name) }
                                .padding(10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(
                                model = artist.imageUrl,
                                contentDescription = artist.name,
                                modifier = Modifier
                                    .size(48.dp)
                                    .clip(CircleShape),
                                contentScale = ContentScale.Crop
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Column {
                                Text(artist.name, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                Text("Artist · ${artist.rank}", color = MelodyTextSecondary, fontSize = 12.sp)
                            }
                        }
                    }
                }

                if (searchResults.isNotEmpty()) {
                    val topResult = searchResults.first()

                    item {
                        Text(
                            text = "Top result",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White,
                            modifier = Modifier.padding(vertical = 6.dp)
                        )

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(22.dp))
                                .background(MelodyCard)
                                .border(0.75.dp, MelodyPrimary.copy(alpha = 0.25f), RoundedCornerShape(22.dp))
                                .clickable { onSongClick(topResult, searchResults) }
                                .padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AsyncImage(
                                model = topResult.getFullCoverUrl(),
                                contentDescription = topResult.title,
                                modifier = Modifier
                                    .size(64.dp)
                                    .clip(RoundedCornerShape(14.dp)),
                                contentScale = ContentScale.Crop
                            )
                            Spacer(modifier = Modifier.width(14.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = topResult.title,
                                    color = Color.White,
                                    fontSize = 17.sp,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Spacer(modifier = Modifier.height(4.dp))
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(50))
                                            .background(MelodyPrimary)
                                            .padding(horizontal = 8.dp, vertical = 2.dp)
                                    ) {
                                        Text(
                                            text = "TOP MATCH",
                                            fontSize = 9.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = MelodyOnPrimary
                                        )
                                    }
                                    Text(
                                        text = topResult.artist,
                                        color = MelodyTextSecondary,
                                        fontSize = 12.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(14.dp))
                        Text(
                            text = "Songs (${searchResults.size})",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White,
                            modifier = Modifier.padding(bottom = 4.dp)
                        )
                    }

                    items(searchResults, key = { it.id }) { song ->
                        SongListItem(
                            song = song,
                            onClick = { onSongClick(song, searchResults) }
                        )
                    }
                } else if (matchedArtists.isEmpty()) {
                    item {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 48.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "Couldn't find \"$searchQuery\"",
                                    fontSize = 17.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(
                                    text = "Try Telugu, Hindi, Phonk, Slowed, or an artist name",
                                    fontSize = 13.sp,
                                    color = MelodyTextSecondary
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun BrowseCategoryCard(
    category: BrowseCategory,
    onClick: () -> Unit
) {
    val shape = RoundedCornerShape(22.dp)
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(104.dp)
            .clip(shape)
            .background(category.color)
            .border(0.75.dp, MelodyGlassBorder, shape)
            .clickable { onClick() }
    ) {
        Column(
            modifier = Modifier
                .align(Alignment.TopStart)
                .fillMaxWidth(0.68f)
                .padding(14.dp)
        ) {
            Text(
                text = category.title,
                color = Color.White,
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = category.subtitle,
                color = MelodyTextSecondary,
                fontSize = 11.sp,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
        }

        AsyncImage(
            model = category.sampleImage,
            contentDescription = category.title,
            modifier = Modifier
                .size(64.dp)
                .align(Alignment.BottomEnd)
                .offset(x = 10.dp, y = 10.dp)
                .rotate(22f)
                .clip(RoundedCornerShape(12.dp)),
            contentScale = ContentScale.Crop
        )
    }
}
