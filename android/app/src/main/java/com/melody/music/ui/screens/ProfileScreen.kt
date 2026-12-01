package com.melody.music.ui.screens

import android.content.Intent
import android.net.Uri
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.melody.music.R
import com.melody.music.data.api.ApiClient
import com.melody.music.player.MelodyPlayerManager
import com.melody.music.ui.theme.*

@Composable
fun ProfileScreen(
    onOpenActivation: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val clipboardManager = LocalClipboardManager.current
    val isActivated by ApiClient.isActivatedFlow.collectAsState()
    val storedUser by ApiClient.currentUserFlow.collectAsState()
    var liveUser by remember(storedUser) { mutableStateOf(storedUser) }
    var activeDevicesCount by remember { mutableStateOf(1) }

    LaunchedEffect(isActivated) {
        if (isActivated) {
            try {
                val res = ApiClient.service.getDevices()
                if (res.isSuccessful) {
                    val body = res.body()
                    val userMap = body?.get("user") as? Map<*, *>
                    if (userMap != null) {
                        val parsed = com.google.gson.Gson().fromJson(
                            com.google.gson.Gson().toJson(userMap),
                            com.melody.music.data.model.AndroidUserProfile::class.java
                        )
                        liveUser = parsed
                        ApiClient.currentUser = parsed
                        ApiClient.saveSession(context, ApiClient.deviceToken ?: "", parsed)
                    }
                    val count = (body?.get("count") as? Number)?.toInt() ?: 1
                    activeDevicesCount = count
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    val user = liveUser ?: ApiClient.currentUser
    val likedSongIds by MelodyPlayerManager.likedSongIds.collectAsState()
    val glassCardBrush = Brush.verticalGradient(
        colors = listOf(Color(0x16FFFFFF), Color(0x0AFFFFFF))
    )

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(MelodyBg)
            .statusBarsPadding()
            .padding(horizontal = 20.dp)
    ) {
        item {
            Spacer(modifier = Modifier.height(22.dp))
            Text(
                text = "ACCOUNT",
                fontSize = 10.sp,
                fontWeight = FontWeight.SemiBold,
                letterSpacing = 1.4.sp,
                color = MelodyTextMuted
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = if (isActivated && user != null) "Your Profile" else "Account",
                fontSize = 27.sp,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
            Spacer(modifier = Modifier.height(16.dp))
        }

        if (isActivated && user != null) {
            // Monochrome Smoked-Glass Titanium Profile Card
            item {
                val shape = RoundedCornerShape(24.dp)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(shape)
                        .background(glassCardBrush)
                        .border(0.75.dp, MelodyGlassBorder, shape)
                        .padding(22.dp)
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        // Brushed Silver Monogram Avatar
                        Box(
                            modifier = Modifier
                                .size(76.dp)
                                .clip(CircleShape)
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color(0x28FFFFFF), Color(0x0EFFFFFF))
                                    )
                                )
                                .border(1.dp, Color(0x33FFFFFF), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            val initials = "${user.firstName.take(1)}${user.surname.take(1)}".uppercase()
                            Text(
                                text = initials.ifBlank { "M" },
                                color = Color.White,
                                fontSize = 26.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        Text(
                            text = "${user.firstName} ${user.surname}",
                            fontSize = 21.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )

                        Spacer(modifier = Modifier.height(2.dp))

                        Text(
                            text = "+91 ${user.mobile}" + (user.email?.let { " · $it" } ?: ""),
                            fontSize = 12.sp,
                            color = MelodyTextSecondary
                        )

                        Spacer(modifier = Modifier.height(12.dp))

                        Surface(
                            shape = RoundedCornerShape(50),
                            color = Color(0x18FFFFFF),
                            border = BorderStroke(0.75.dp, Color(0x2AFFFFFF))
                        ) {
                            Text(
                                text = if (user.plan == "lifetime") "LIFETIME ACCESS" else "ACTIVE MEMBER",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                letterSpacing = 1.sp,
                                color = Color.White,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 5.dp)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))
            }

            // Monochrome Smoked-Glass Stats
            item {
                val statShape = RoundedCornerShape(18.dp)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(statShape)
                            .background(glassCardBrush)
                            .border(0.75.dp, MelodyGlassBorder, statShape)
                            .padding(14.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Icon(Icons.Default.Favorite, contentDescription = "Liked", tint = Color.White, modifier = Modifier.size(19.dp))
                            Spacer(modifier = Modifier.height(5.dp))
                            Text(text = likedSongIds.size.toString(), fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            Text(text = "Liked Songs", fontSize = 11.sp, color = MelodyTextSecondary)
                        }
                    }

                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(statShape)
                            .background(glassCardBrush)
                            .border(0.75.dp, MelodyGlassBorder, statShape)
                            .padding(14.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Icon(Icons.Default.Devices, contentDescription = "Devices", tint = Color.White, modifier = Modifier.size(19.dp))
                            Spacer(modifier = Modifier.height(5.dp))
                            Text(text = "$activeDevicesCount / 5", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            Text(text = "Active Devices", fontSize = 11.sp, color = MelodyTextSecondary)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))
            }

            // Sync Licence Key Card
            item {
                val keyShape = RoundedCornerShape(22.dp)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(keyShape)
                        .background(glassCardBrush)
                        .border(0.75.dp, MelodyGlassBorder, keyShape)
                        .padding(16.dp)
                ) {
                    Column {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "SYNC KEY",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = MelodyTextSecondary,
                                letterSpacing = 1.2.sp
                            )
                            Text(
                                text = "Never Expires",
                                fontSize = 11.sp,
                                color = MelodyTextMuted
                            )
                        }

                        Spacer(modifier = Modifier.height(10.dp))

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0x66000000))
                                .border(0.5.dp, MelodyGlassBorder, RoundedCornerShape(14.dp))
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = user.formattedKey.ifBlank { user.licenceKey },
                                color = Color.White,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 14.sp,
                                letterSpacing = 1.sp
                            )

                            Button(
                                onClick = {
                                    clipboardManager.setText(AnnotatedString(user.formattedKey))
                                    Toast.makeText(context, "Key copied to clipboard", Toast.LENGTH_SHORT).show()
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color.White,
                                    contentColor = MelodyOnPrimary
                                ),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                shape = RoundedCornerShape(50)
                            ) {
                                Icon(Icons.Default.ContentCopy, contentDescription = "Copy", modifier = Modifier.size(13.dp))
                                Spacer(modifier = Modifier.width(5.dp))
                                Text("Copy", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }

                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Use this key on Web or other phones to sync playlists and liked songs automatically.",
                            fontSize = 11.sp,
                            color = MelodyTextMuted
                        )
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))
            }

            // Audio Quality & Cloud Status Card
            item {
                val cardShape = RoundedCornerShape(22.dp)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(cardShape)
                        .background(glassCardBrush)
                        .border(0.75.dp, MelodyGlassBorder, cardShape)
                        .padding(16.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "AUDIO & CLOUD SYNC",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = MelodyTextMuted,
                                letterSpacing = 1.2.sp
                            )
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = Color(0x18FFFFFF)
                            ) {
                                Text(
                                    text = "ACTIVE",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text("Streaming Audio Quality", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                                Text("High-fidelity stream from edge CDN", color = MelodyTextSecondary, fontSize = 11.sp)
                            }
                            Text(
                                "320 kbps",
                                color = Color.White,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 12.sp
                            )
                        }

                        Divider(color = MelodyDivider)

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text("Cloud Library Sync", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                                Text("Playlists & favourites synced in real time", color = MelodyTextSecondary, fontSize = 11.sp)
                            }
                            Icon(Icons.Default.CloudDone, contentDescription = "Synced", tint = Color.White, modifier = Modifier.size(18.dp))
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))
            }

            // Sign Out Button
            item {
                Button(
                    onClick = {
                        ApiClient.clearSession(context)
                        Toast.makeText(context, "Signed out successfully", Toast.LENGTH_SHORT).show()
                    },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Color(0x1AEF4444),
                        contentColor = Color(0xFFF87171)
                    ),
                    shape = RoundedCornerShape(50)
                ) {
                    Icon(Icons.Default.ExitToApp, contentDescription = "Sign Out", modifier = Modifier.size(17.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Sign Out on this Device", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                }

                Spacer(modifier = Modifier.height(18.dp))
            }
        } else {
            // Unauthenticated Clean Smoked-Glass Account Card
            item {
                val shape = RoundedCornerShape(24.dp)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(shape)
                        .background(glassCardBrush)
                        .border(0.75.dp, MelodyGlassBorder, shape)
                        .padding(24.dp)
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(
                            modifier = Modifier
                                .size(60.dp)
                                .clip(CircleShape)
                                .background(Color(0x1CFFFFFF))
                                .border(1.dp, Color(0x2EFFFFFF), CircleShape),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.VpnKey, contentDescription = "Sync Key", tint = Color.White, modifier = Modifier.size(26.dp))
                        }

                        Spacer(modifier = Modifier.height(16.dp))

                        Text(
                            text = "Melody Cloud Sync",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )

                        Spacer(modifier = Modifier.height(6.dp))

                        Text(
                            text = "Sign in with your sync key to keep custom playlists and liked songs synchronized across up to 5 devices.",
                            fontSize = 13.sp,
                            color = MelodyTextSecondary,
                            textAlign = TextAlign.Center,
                            lineHeight = 19.sp
                        )

                        Spacer(modifier = Modifier.height(20.dp))

                        Button(
                            onClick = onOpenActivation,
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color.White,
                                contentColor = MelodyOnPrimary
                            ),
                            shape = RoundedCornerShape(50)
                        ) {
                            Text("Sign In / Enter Sync Key", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))
            }
        }

        // Monochrome Voluntary Sponsor Card (GitHub Sponsors + Binance USDT BEP20)
        item {
            val binanceAddress = "0x992de9de5b80e98272e64a6f4cc3a49f4ec80198"
            var showBinanceQr by remember { mutableStateOf(false) }
            val sponsorShape = RoundedCornerShape(22.dp)

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(sponsorShape)
                    .background(glassCardBrush)
                    .border(0.75.dp, MelodyGlassBorder, sponsorShape)
                    .padding(18.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "SPONSOR MELODY",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = MelodyTextMuted,
                                letterSpacing = 1.2.sp
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "Support Open-Source Development",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color.White
                            )
                            Text(
                                text = "Voluntary support keeps servers fast and free.",
                                fontSize = 11.sp,
                                color = MelodyTextSecondary
                            )
                        }
                        Icon(
                            Icons.Default.Favorite,
                            contentDescription = "Sponsor",
                            tint = Color.White.copy(alpha = 0.85f),
                            modifier = Modifier.size(20.dp)
                        )
                    }

                    // Pure White GitHub Sponsors CTA
                    Button(
                        onClick = {
                            try {
                                context.startActivity(
                                    Intent(Intent.ACTION_VIEW, Uri.parse("https://github.com/sponsors/SonyLucky7"))
                                )
                            } catch (_: Exception) {
                                Toast.makeText(context, "github.com/sponsors/SonyLucky7", Toast.LENGTH_SHORT).show()
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color.White,
                            contentColor = MelodyOnPrimary
                        ),
                        shape = RoundedCornerShape(50)
                    ) {
                        Icon(Icons.Default.Favorite, contentDescription = null, modifier = Modifier.size(15.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("GitHub Sponsors (@SonyLucky7)", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                    }

                    // Monochrome Binance USDT (BEP20) Box
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0x55000000))
                            .border(0.75.dp, MelodyGlassBorder, RoundedCornerShape(16.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Binance USDT · BSC (BEP20)",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color.White
                            )
                            TextButton(
                                onClick = { showBinanceQr = !showBinanceQr },
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp)
                            ) {
                                Text(
                                    text = if (showBinanceQr) "Hide QR" else "Show QR",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MelodyTextSecondary
                                )
                            }
                        }

                        if (showBinanceQr) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 4.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(172.dp)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(Color.White)
                                        .padding(8.dp)
                                ) {
                                    Image(
                                        painter = painterResource(id = R.drawable.binance_usdt_qr_compact),
                                        contentDescription = "Binance USDT BEP20 QR Code",
                                        modifier = Modifier.fillMaxSize(),
                                        contentScale = ContentScale.Fit
                                    )
                                }
                            }
                        }

                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0x14FFFFFF))
                                .clickable {
                                    clipboardManager.setText(AnnotatedString(binanceAddress))
                                    Toast.makeText(context, "Binance USDT (BEP20) address copied", Toast.LENGTH_SHORT).show()
                                }
                                .padding(horizontal = 10.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = binanceAddress,
                                fontSize = 10.sp,
                                fontFamily = FontFamily.Monospace,
                                color = Color.White.copy(alpha = 0.9f),
                                modifier = Modifier.weight(1f),
                                maxLines = 2
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Icon(
                                Icons.Default.ContentCopy,
                                contentDescription = "Copy Binance Address",
                                tint = Color.White,
                                modifier = Modifier.size(15.dp)
                            )
                        }

                        Text(
                            text = "Network: BNB Smart Chain (BEP20) · Don't send NFTs to this address.",
                            fontSize = 10.sp,
                            color = MelodyTextMuted
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))
        }

        // Legal, Privacy & App Version Card
        item {
            val legalShape = RoundedCornerShape(22.dp)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(legalShape)
                    .background(glassCardBrush)
                    .border(0.75.dp, MelodyGlassBorder, legalShape)
                    .padding(16.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = "ABOUT & LEGAL",
                        fontSize = 10.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = MelodyTextMuted,
                        letterSpacing = 1.2.sp
                    )

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                try {
                                    context.startActivity(
                                        Intent(Intent.ACTION_VIEW, Uri.parse("https://melody-chi-nine.vercel.app/privacy.html"))
                                    )
                                } catch (_: Exception) {
                                    Toast.makeText(context, "Privacy Policy: melody-chi-nine.vercel.app/privacy.html", Toast.LENGTH_SHORT).show()
                                }
                            }
                            .padding(vertical = 4.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Privacy Policy", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                            Text("How Melody protects your data & offline library", color = MelodyTextSecondary, fontSize = 11.sp)
                        }
                        Icon(Icons.Default.OpenInNew, contentDescription = "Open Privacy Policy", tint = MelodyTextSecondary, modifier = Modifier.size(17.dp))
                    }

                    Divider(color = MelodyDivider)

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                try {
                                    context.startActivity(
                                        Intent(Intent.ACTION_VIEW, Uri.parse("https://melody-chi-nine.vercel.app/terms.html"))
                                    )
                                } catch (_: Exception) {
                                    Toast.makeText(context, "Terms: melody-chi-nine.vercel.app/terms.html", Toast.LENGTH_SHORT).show()
                                }
                            }
                            .padding(vertical = 4.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Terms of Service", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                            Text("Usage terms, copyright & support information", color = MelodyTextSecondary, fontSize = 11.sp)
                        }
                        Icon(Icons.Default.OpenInNew, contentDescription = "Open Terms of Service", tint = MelodyTextSecondary, modifier = Modifier.size(17.dp))
                    }

                    Divider(color = MelodyDivider)

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                try {
                                    val notifIntent = Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                                        putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, context.packageName)
                                    }
                                    context.startActivity(notifIntent)
                                } catch (_: Exception) {
                                    Toast.makeText(context, "Open Settings -> Apps -> Melody -> Notifications", Toast.LENGTH_LONG).show()
                                }
                            }
                            .padding(vertical = 4.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Lock Screen & Notification Controls", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                            Text("Ensure Show on Lock screen is enabled in settings", color = MelodyTextSecondary, fontSize = 11.sp)
                        }
                        Icon(Icons.Default.NotificationsActive, contentDescription = "Notification Settings", tint = MelodyTextSecondary, modifier = Modifier.size(17.dp))
                    }

                    Divider(color = MelodyDivider)

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("App Version", color = MelodyTextSecondary, fontSize = 12.sp)
                        Text("Melody v1.2.9 (Build 21)", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }

            Spacer(modifier = Modifier.height(104.dp))
        }
    }
}
