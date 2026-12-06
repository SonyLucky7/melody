package com.melody.tv

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build

class MelodyTvApplication : Application() {
    companion object {
        const val PLAYBACK_CHANNEL_ID = "melody_tv_playback"
        lateinit var instance: MelodyTvApplication
            private set
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                PLAYBACK_CHANNEL_ID,
                "Melody TV Playback",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Background 320k studio audio streaming on TV"
            }
            val nm = getSystemService(NotificationManager::class.java)
            nm?.createNotificationChannel(channel)
        }
    }
}
