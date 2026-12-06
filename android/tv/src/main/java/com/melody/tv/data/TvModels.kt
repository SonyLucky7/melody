package com.melody.tv.data

import com.google.gson.annotations.SerializedName

data class TvSong(
    @SerializedName("id") val id: Long,
    @SerializedName("title") val title: String,
    @SerializedName("artist") val artist: String,
    @SerializedName("album") val album: String?,
    @SerializedName("language") val language: String?,
    @SerializedName("duration_seconds") val durationSeconds: Int,
    @SerializedName("cover_url") val coverUrl: String?
) {
    fun getFullCoverUrl(): String {
        if (coverUrl.isNullOrBlank() || coverUrl.contains("Melody-Logo")) {
            val alb = album?.lowercase() ?: ""
            val art = artist.lowercase()
            val tit = title.lowercase()
            return when {
                alb.contains("motivation vol. 1") -> "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80"
                alb.contains("motivation vol. 2") -> "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80"
                alb.contains("phonk") || alb.contains("brazil") || tit.contains("montagem") -> "https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23"
                art.contains("weeknd") -> "https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg"
                art.contains("moose wala") -> "https://melody-chi-nine.vercel.app/covers/desi-295-mvs26s80.jpg"
                art.contains("honey singh") -> "https://melody-chi-nine.vercel.app/covers/desi-dope-shope-mvs2dv2r.jpg"
                art.contains("lana") -> "https://melody-chi-nine.vercel.app/covers/lana-collection.jpg"
                art.contains("ariana") -> "https://melody-chi-nine.vercel.app/covers/ariana-7-rings-mvrzjch5.jpg"
                else -> "https://melody-chi-nine.vercel.app/Melody-Logo-512.png"
            }
        }
        if (coverUrl.startsWith("http://") || coverUrl.startsWith("https://")) return coverUrl
        return "https://melody-chi-nine.vercel.app/${coverUrl.removePrefix("/").replace(" ", "%20")}"
    }

    fun getFormattedDuration(): String {
        val m = durationSeconds / 60
        val s = durationSeconds % 60
        return String.format("%d:%02d", m, s)
    }
}

data class TvSongResponse(
    @SerializedName("success") val success: Boolean = false,
    @SerializedName("data") val data: List<TvSong> = emptyList(),
    @SerializedName("total") val total: Int = 0
)

data class TvPlaylist(
    @SerializedName("id") val id: Long,
    @SerializedName("name") val name: String,
    @SerializedName("total_songs") val totalSongs: Int? = 0,
    @SerializedName("cover_url") val coverUrl: String? = null,
    @SerializedName("description") val description: String? = null
)

data class TvPlaylistsResponse(
    @SerializedName("success") val success: Boolean = false,
    @SerializedName("data") val data: List<TvPlaylist> = emptyList()
)

data class TvPlaylistSongsResponse(
    @SerializedName("success") val success: Boolean = false,
    @SerializedName("songs") val songs: List<TvSong> = emptyList()
)

data class TvUserProfile(
    @SerializedName("firstName") val firstName: String = "Melody",
    @SerializedName("surname") val surname: String = "",
    @SerializedName("mobile") val mobile: String = "",
    @SerializedName("plan") val plan: String = "lifetime",
    @SerializedName("licenceKey") val licenceKey: String = "",
    @SerializedName("formattedKey") val formattedKey: String = ""
)

data class TvLyricsResponse(
    @SerializedName("success") val success: Boolean = false,
    @SerializedName("found") val found: Boolean = false,
    @SerializedName("syncedLyrics") val syncedLyrics: String? = null,
    @SerializedName("plainLyrics") val plainLyrics: String? = null,
    @SerializedName("instrumental") val instrumental: Boolean = false
)

data class TvLyricLine(val timeMs: Long, val text: String)

fun parseTvLrc(lrc: String?): List<TvLyricLine> {
    if (lrc.isNullOrBlank()) return emptyList()
    val regex = Regex("""\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?]""")
    val out = mutableListOf<TvLyricLine>()
    for (raw in lrc.split(Regex("\\r?\\n"))) {
        val matches = regex.findAll(raw).toList()
        if (matches.isEmpty()) continue
        val text = raw.replace(regex, "").trim()
        if (text.isEmpty()) continue
        for (m in matches) {
            val mins = m.groupValues[1].toLongOrNull() ?: 0L
            val secs = m.groupValues[2].toLongOrNull() ?: 0L
            val frac = m.groupValues[3]
            val ms = when (frac.length) {
                0 -> 0L
                1 -> (frac.toLongOrNull() ?: 0L) * 100L
                2 -> (frac.toLongOrNull() ?: 0L) * 10L
                else -> (frac.take(3).toLongOrNull() ?: 0L)
            }
            out.add(TvLyricLine(mins * 60_000L + secs * 1_000L + ms, text))
        }
    }
    return out.sortedBy { it.timeMs }
}

fun findTvActiveLyricIndex(lines: List<TvLyricLine>, posMs: Long): Int {
    if (lines.isEmpty()) return -1
    var lo = 0
    var hi = lines.size - 1
    var ans = -1
    val adjusted = posMs + 260L
    while (lo <= hi) {
        val mid = (lo + hi) ushr 1
        if (lines[mid].timeMs <= adjusted) {
            ans = mid
            lo = mid + 1
        } else {
            hi = mid - 1
        }
    }
    return ans
}

data class TvArtistInfo(val name: String, val imageUrl: String, val tag: String)

val TV_FEATURED_ARTISTS = listOf(
    TvArtistInfo("The Weeknd", "https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg", "Global Icon"),
    TvArtistInfo("Sidhu Moose Wala", "https://melody-chi-nine.vercel.app/covers/desi-295-mvs26s80.jpg", "Punjabi Legend"),
    TvArtistInfo("Yo Yo Honey Singh", "https://melody-chi-nine.vercel.app/covers/desi-dope-shope-mvs2dv2r.jpg", "Desi Pop"),
    TvArtistInfo("Ariana Grande", "https://melody-chi-nine.vercel.app/covers/ariana-7-rings-mvrzjch5.jpg", "Pop Royalty"),
    TvArtistInfo("Lana Del Rey", "https://melody-chi-nine.vercel.app/covers/lana-collection.jpg", "Cinematic"),
    TvArtistInfo("2Pac", "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80", "Hip-Hop"),
    TvArtistInfo("50 Cent", "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80", "Classic Rap")
)

val PUBLIC_TV_PLAYLISTS = listOf(
    TvPlaylist(14L, "A Telugu", 34, "https://mosaic.scdn.co/640/ab67616d00001e02455b426149833ff977f81656ab67616d00001e027e23cd1ca5abcf039d176f08ab67616d00001e027fe12eefb56610912fa8f9b4ab67616d00001e0284351604b643064b97982db5", "Vennelave Vennelave, Maate Vinadhuga, Inthandham & South melodies."),
    TvPlaylist(15L, "A Hindi", 10, "https://mosaic.scdn.co/640/ab67616d00001e0209da21afe2776c8de40a80c5ab67616d00001e027037561f1e7a2c5ff3cd0a38ab67616d00001e028cc367c22cb50f8e2d0f9777ab67616d00001e02d54393280e88a142bf31265f", "Jhume Re Gori, Afghan Jalebi, Chikni Chameli, Dholida & Bollywood hits."),
    TvPlaylist(13L, "Top The Weeknd Songs", 28, "https://melody-chi-nine.vercel.app/covers/the-weeknd-avatar.jpg", "Blinding Lights, Starboy, Save Your Tears, Die For You & global hits."),
    TvPlaylist(10L, "Motivation Vol. 1", 92, "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80", "Drake, Lil Wayne, 50 Cent, Eminem & high-energy bangers."),
    TvPlaylist(11L, "Motivation Vol. 2", 91, "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80", "Workout anthems and bass-heavy power tracks."),
    TvPlaylist(12L, "Brazil Phonk Essentials", 327, "https://image-cdn-ak.spotifycdn.com/image/ab67706c0000d72c469ab8293c7d2056b6c9df23", "Montagem, Automotivo & Brazilian drift phonk."),
    TvPlaylist(3L, "Slowed + Reverb Essentials", 137, "https://melody-chi-nine.vercel.app/covers/weeknd-song-7.jpg", "Late night slowed + reverb ambient studio sessions."),
    TvPlaylist(4L, "Sidhu Moose Wala Legends", 9, "https://melody-chi-nine.vercel.app/covers/desi-295-mvs26s80.jpg", "295, The Last Ride, Legend, Levels & So High."),
    TvPlaylist(5L, "Yo Yo Honey Singh Blockbusters", 10, "https://melody-chi-nine.vercel.app/covers/desi-dope-shope-mvs2dv2r.jpg", "Dope Shope, Blue Eyes, Desi Kalakaar & Love Dose."),
    TvPlaylist(7L, "Lana Del Rey Aesthetics", 31, "https://melody-chi-nine.vercel.app/covers/lana-collection.jpg", "Summertime Sadness, Video Games & Born to Die."),
    TvPlaylist(8L, "Ariana Grande Top Hits", 60, "https://melody-chi-nine.vercel.app/covers/ariana-7-rings-mvrzjch5.jpg", "7 rings, thank u next, positions & Dangerous Woman.")
)

fun isTvArtistMatch(songArtist: String?, targetArtist: String?): Boolean {
    if (songArtist.isNullOrBlank() || targetArtist.isNullOrBlank()) return false
    val s = songArtist.lowercase().trim()
    val t = targetArtist.lowercase().trim()
    if (s == t || (t.length >= 4 && s.contains(t))) return true
    val aliases = mapOf(
        "the weeknd" to listOf("weeknd", "abel tesfaye"),
        "yo yo honey singh" to listOf("honey singh", "honeysingh"),
        "sidhu moose wala" to listOf("sidhu moose", "moose wala", "moosewala"),
        "lana del rey" to listOf("lana del rey"),
        "ariana grande" to listOf("ariana grande", "ariana"),
        "2pac" to listOf("2pac", "tupac"),
        "50 cent" to listOf("50 cent", "50cent")
    )
    aliases[t]?.let { list -> return list.any { s.contains(it) } }
    return false
}

fun getTvPlaylistTracks(playlist: TvPlaylist, catalog: List<TvSong>): List<TvSong> {
    val name = playlist.name.lowercase()
    return when {
        playlist.id == 15L || name == "a hindi" -> catalog.filter { it.album?.equals("A Hindi", true) == true || it.title.contains("chikni chameli", true) }
        playlist.id == 14L || name == "a telugu" -> catalog.filter { it.album?.equals("A Telugu", true) == true || it.album?.equals("Adithi", true) == true }
        playlist.id == 13L || name.contains("weeknd") -> catalog.filter { it.album?.contains("weeknd", true) == true || isTvArtistMatch(it.artist, "The Weeknd") }
        playlist.id == 10L -> catalog.filter { it.album.equals("Motivation Vol. 1", true) }
        playlist.id == 11L -> catalog.filter { it.album.equals("Motivation Vol. 2", true) }
        playlist.id == 12L || name.contains("phonk") -> catalog.filter { it.language.equals("phonk", true) || it.album?.contains("phonk", true) == true || it.album?.contains("brazil", true) == true }
        playlist.id == 3L || name.contains("slowed") -> catalog.filter { it.title.contains("slowed", true) || it.title.contains("reverb", true) || it.album?.contains("slowed", true) == true }
        playlist.id == 4L -> catalog.filter { isTvArtistMatch(it.artist, "Sidhu Moose Wala") }
        playlist.id == 5L -> catalog.filter { isTvArtistMatch(it.artist, "Yo Yo Honey Singh") }
        playlist.id == 7L -> catalog.filter { isTvArtistMatch(it.artist, "Lana Del Rey") }
        playlist.id == 8L -> catalog.filter { isTvArtistMatch(it.artist, "Ariana Grande") }
        else -> catalog.filter { it.album?.equals(name, true) == true }
    }
}
