package com.melody.music.data.api

import android.content.Context
import com.google.gson.Gson
import com.melody.music.data.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*
import java.util.UUID
import java.util.concurrent.TimeUnit

interface MelodyApiService {

    @GET("api/songs")
    suspend fun getSongs(
        @Query("search") search: String? = null,
        @Query("language") language: String? = null,
        @Query("limit") limit: Int = 100,
        @Query("offset") offset: Int = 0
    ): SongResponse

    @GET("api/songs/{id}")
    suspend fun getSongDetails(@Path("id") id: Long): Response<Map<String, Any>>

    @GET("api/songs/{id}/play")
    suspend fun requestPlayUrl(@Path("id") id: Long): PlayUrlResponse

    @GET("api/stream/{id}/prewarm")
    suspend fun prewarmStream(@Path("id") id: Long): Response<Map<String, Any>>

    @POST("api/songs/{id}/played")
    suspend fun recordPlayed(@Path("id") id: Long): Response<Unit>

    @GET("api/history")
    suspend fun getRecentlyPlayed(): SongResponse

    // --- Favourites (PostgreSQL Synced) ---
    @GET("api/favourites")
    suspend fun getFavourites(): SongResponse

    @POST("api/favourites/{id}")
    suspend fun addFavourite(@Path("id") id: Long): Response<Unit>

    @DELETE("api/favourites/{id}")
    suspend fun removeFavourite(@Path("id") id: Long): Response<Unit>

    // --- Playlists (PostgreSQL Synced) ---
    @GET("api/playlists")
    suspend fun getPlaylists(): PlaylistsResponse

    @POST("api/playlists")
    suspend fun createPlaylist(@Body body: Map<String, String>): Response<Map<String, Any>>

    @GET("api/playlists/{id}")
    suspend fun getPlaylistSongs(@Path("id") id: Long): PlaylistSongsResponse

    @POST("api/playlists/{id}/songs")
    suspend fun addSongToPlaylist(@Path("id") playlistId: Long, @Body body: Map<String, Long>): Response<Unit>

    @DELETE("api/playlists/{id}/songs/{songId}")
    suspend fun removeSongFromPlaylist(@Path("id") playlistId: Long, @Path("songId") songId: Long): Response<Unit>

    @DELETE("api/playlists/{id}")
    suspend fun deletePlaylist(@Path("id") playlistId: Long): Response<Unit>

    // --- Authentication & Devices ---
    @POST("activate")
    suspend fun activateKey(@Body body: Map<String, String>): Response<Map<String, Any>>

    @GET("devices")
    suspend fun getDevices(): Response<Map<String, Any>>

    @POST("devices/{deviceId}/logout")
    suspend fun logoutDevice(@Path("deviceId") deviceId: String): Response<Unit>

    @POST("api/checkout/free")
    suspend fun getFreeKey(@Body body: Map<String, String>): Response<Map<String, Any>>

    // --- Live Synced Lyrics ---
    @GET("api/lyrics")
    suspend fun getLyrics(
        @Query("title") title: String,
        @Query("artist") artist: String,
        @Query("duration") duration: Int? = null
    ): LyricsResponse
}

object ApiClient {
    // Primary Vercel Serverless Edge Backend (24/7 never suspends!) + Automatic Render Failover
    const val PRIMARY_BASE_URL = "https://melody-chi-nine.vercel.app/"
    const val FALLBACK_BASE_URL = "https://melody-mzsm.onrender.com/"

    @Volatile
    var baseUrl = PRIMARY_BASE_URL
    var deviceToken: String? = null
    var deviceId: String = "android-" + UUID.randomUUID().toString().take(12)
    var currentUser: AndroidUserProfile? = null

    private val _isActivatedFlow = MutableStateFlow(false)
    val isActivatedFlow: StateFlow<Boolean> = _isActivatedFlow.asStateFlow()

    private val _currentUserFlow = MutableStateFlow<AndroidUserProfile?>(null)
    val currentUserFlow: StateFlow<AndroidUserProfile?> = _currentUserFlow.asStateFlow()

    val isActivated: Boolean
        get() = !deviceToken.isNullOrBlank()

    fun init(context: Context) {
        val prefs = context.getSharedPreferences("melody_prefs", Context.MODE_PRIVATE)
        
        // Persistent unique device ID (prevents hitting 5-device limit on restart)
        var savedDeviceId = prefs.getString("device_id", null)
        if (savedDeviceId.isNullOrBlank()) {
            savedDeviceId = "android-" + UUID.randomUUID().toString().take(12)
            prefs.edit().putString("device_id", savedDeviceId).apply()
        }
        deviceId = savedDeviceId

        // Persistent session token
        deviceToken = prefs.getString("device_token", null)
        _isActivatedFlow.value = !deviceToken.isNullOrBlank()

        // Persistent user profile
        val userJson = prefs.getString("user_profile", null)
        if (!userJson.isNullOrBlank()) {
            try {
                currentUser = Gson().fromJson(userJson, AndroidUserProfile::class.java)
                _currentUserFlow.value = currentUser
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    fun saveSession(context: Context, token: String, user: AndroidUserProfile?) {
        deviceToken = token
        currentUser = user
        _isActivatedFlow.value = token.isNotBlank()
        _currentUserFlow.value = user
        val prefs = context.getSharedPreferences("melody_prefs", Context.MODE_PRIVATE)
        val editor = prefs.edit().putString("device_token", token)
        if (user != null) {
            editor.putString("user_profile", Gson().toJson(user))
        }
        editor.apply()
    }

    fun clearSession(context: Context) {
        deviceToken = null
        currentUser = null
        _isActivatedFlow.value = false
        _currentUserFlow.value = null
        val prefs = context.getSharedPreferences("melody_prefs", Context.MODE_PRIVATE)
        prefs.edit().remove("device_token").remove("user_profile").apply()
    }

    private val okHttpClient: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .addInterceptor { chain ->
                val requestBuilder = chain.request().newBuilder()
                    .addHeader("x-device-id", deviceId)
                deviceToken?.let { token ->
                    requestBuilder.addHeader("Authorization", "Bearer $token")
                }
                chain.proceed(requestBuilder.build())
            }
            .addInterceptor(HttpLoggingInterceptor().apply {
                level = HttpLoggingInterceptor.Level.BASIC
            })
            .retryOnConnectionFailure(true)
            .connectTimeout(20, TimeUnit.SECONDS)
            .readTimeout(25, TimeUnit.SECONDS)
            .build()
    }

    val primaryService: MelodyApiService by lazy {
        Retrofit.Builder()
            .baseUrl(PRIMARY_BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(MelodyApiService::class.java)
    }

    val fallbackService: MelodyApiService by lazy {
        Retrofit.Builder()
            .baseUrl(FALLBACK_BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(MelodyApiService::class.java)
    }

    val service: MelodyApiService
        get() = if (baseUrl == FALLBACK_BASE_URL) fallbackService else primaryService

    val apiService: MelodyApiService
        get() = service

    /**
     * Fetches songs with automatic Render -> Vercel Edge failover so Indian mobile carriers
     * or cold starts never stall the app on "Connecting to Melody Cloud...".
     */
    suspend fun getSongsResilient(limit: Int = 100, offset: Int = 0): SongResponse? {
        // 1. Try current active backend first
        val first = try {
            service.getSongs(limit = limit, offset = offset)
        } catch (e: Exception) {
            android.util.Log.w("MelodyApi", "Primary getSongs(offset=$offset) failed: ${e.message}")
            null
        }
        if (first != null && first.success) return first

        // 2. Automatically fail over to the alternate backend (Vercel Edge <-> Render)
        val altUrl = if (baseUrl == PRIMARY_BASE_URL) FALLBACK_BASE_URL else PRIMARY_BASE_URL
        val altSvc = if (altUrl == FALLBACK_BASE_URL) fallbackService else primaryService
        val second = try {
            altSvc.getSongs(limit = limit, offset = offset)
        } catch (e: Exception) {
            android.util.Log.w("MelodyApi", "Fallback getSongs(offset=$offset) failed: ${e.message}")
            null
        }
        if (second != null && second.success) {
            baseUrl = altUrl
            return second
        }
        return null
    }

    suspend fun getLyricsResilient(title: String, artist: String, duration: Int? = null): LyricsResponse? {
        return try {
            primaryService.getLyrics(title = title, artist = artist, duration = duration)
        } catch (_: Exception) {
            try {
                fallbackService.getLyrics(title = title, artist = artist, duration = duration)
            } catch (_: Exception) {
                null
            }
        }
    }
}
