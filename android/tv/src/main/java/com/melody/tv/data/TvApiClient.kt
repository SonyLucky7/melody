package com.melody.tv.data

import android.content.Context
import com.google.gson.Gson
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import okhttp3.OkHttpClient
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*
import java.util.UUID
import java.util.concurrent.TimeUnit

interface MelodyTvApiService {
    @GET("api/songs")
    suspend fun getSongs(
        @Query("search") search: String? = null,
        @Query("language") language: String? = null,
        @Query("limit") limit: Int = 100,
        @Query("offset") offset: Int = 0
    ): TvSongResponse

    @GET("api/playlists")
    suspend fun getPlaylists(): TvPlaylistsResponse

    @GET("api/playlists/{id}")
    suspend fun getPlaylistSongs(@Path("id") id: Long): TvPlaylistSongsResponse

    @GET("api/favourites")
    suspend fun getFavourites(): TvSongResponse

    @POST("api/favourites/{id}")
    suspend fun addFavourite(@Path("id") id: Long): Response<Unit>

    @DELETE("api/favourites/{id}")
    suspend fun removeFavourite(@Path("id") id: Long): Response<Unit>

    @GET("api/stream/{id}/prewarm")
    suspend fun prewarmStream(@Path("id") id: Long): Response<Map<String, Any>>

    @POST("api/songs/{id}/played")
    suspend fun recordPlayed(@Path("id") id: Long): Response<Unit>

    @GET("api/lyrics")
    suspend fun getLyrics(
        @Query("title") title: String,
        @Query("artist") artist: String,
        @Query("duration") duration: Int? = null
    ): TvLyricsResponse

    @POST("activate")
    suspend fun activateKey(@Body body: Map<String, String>): Response<Map<String, Any>>
}

object TvApiClient {
    const val PRIMARY_BASE_URL = "https://melody-chi-nine.vercel.app/"
    const val FALLBACK_BASE_URL = "https://melody-mzsm.onrender.com/"

    @Volatile
    var baseUrl = PRIMARY_BASE_URL
    var deviceToken: String? = null
    var deviceId: String = "androidtv-" + UUID.randomUUID().toString().take(12)

    private val _currentUserFlow = MutableStateFlow<TvUserProfile?>(null)
    val currentUserFlow: StateFlow<TvUserProfile?> = _currentUserFlow.asStateFlow()

    fun init(context: Context) {
        val prefs = context.getSharedPreferences("melody_tv_prefs", Context.MODE_PRIVATE)
        var savedId = prefs.getString("device_id", null)
        if (savedId.isNullOrBlank()) {
            savedId = "androidtv-" + UUID.randomUUID().toString().take(12)
            prefs.edit().putString("device_id", savedId).apply()
        }
        deviceId = savedId
        deviceToken = prefs.getString("device_token", null)
        val userJson = prefs.getString("user_profile", null)
        if (!userJson.isNullOrBlank()) {
            try {
                _currentUserFlow.value = Gson().fromJson(userJson, TvUserProfile::class.java)
            } catch (_: Exception) {}
        }
    }

    fun saveSession(context: Context, token: String, user: TvUserProfile?) {
        deviceToken = token
        _currentUserFlow.value = user
        val prefs = context.getSharedPreferences("melody_tv_prefs", Context.MODE_PRIVATE)
        val editor = prefs.edit().putString("device_token", token)
        if (user != null) editor.putString("user_profile", Gson().toJson(user))
        editor.apply()
    }

    fun clearSession(context: Context) {
        deviceToken = null
        _currentUserFlow.value = null
        context.getSharedPreferences("melody_tv_prefs", Context.MODE_PRIVATE)
            .edit().remove("device_token").remove("user_profile").apply()
    }

    private val okHttpClient: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .addInterceptor { chain ->
                val req = chain.request().newBuilder()
                    .addHeader("x-device-id", deviceId)
                deviceToken?.let { req.addHeader("Authorization", "Bearer $it") }
                chain.proceed(req.build())
            }
            .retryOnConnectionFailure(true)
            .connectTimeout(20, TimeUnit.SECONDS)
            .readTimeout(25, TimeUnit.SECONDS)
            .build()
    }

    val primaryService: MelodyTvApiService by lazy {
        Retrofit.Builder()
            .baseUrl(PRIMARY_BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(MelodyTvApiService::class.java)
    }

    val fallbackService: MelodyTvApiService by lazy {
        Retrofit.Builder()
            .baseUrl(FALLBACK_BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(MelodyTvApiService::class.java)
    }

    val service: MelodyTvApiService
        get() = if (baseUrl == FALLBACK_BASE_URL) fallbackService else primaryService

    suspend fun getSongsResilient(limit: Int = 100, offset: Int = 0): TvSongResponse? {
        val first = try { service.getSongs(limit = limit, offset = offset) } catch (_: Exception) { null }
        if (first != null && first.success) return first
        val altUrl = if (baseUrl == PRIMARY_BASE_URL) FALLBACK_BASE_URL else PRIMARY_BASE_URL
        val altSvc = if (altUrl == FALLBACK_BASE_URL) fallbackService else primaryService
        val second = try { altSvc.getSongs(limit = limit, offset = offset) } catch (_: Exception) { null }
        if (second != null && second.success) {
            baseUrl = altUrl
            return second
        }
        return null
    }

    suspend fun getLyricsResilient(title: String, artist: String, duration: Int? = null): TvLyricsResponse? {
        return try {
            primaryService.getLyrics(title = title, artist = artist, duration = duration)
        } catch (_: Exception) {
            try { fallbackService.getLyrics(title = title, artist = artist, duration = duration) } catch (_: Exception) { null }
        }
    }
}
