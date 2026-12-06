package com.melody.tv.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color

val TvBg = Color(0xFF0B0B0F)
val TvSurface = Color(0xFF14141C)
val TvCard = Color(0xFF1A1A24)
val TvCardFocused = Color(0xFF261C38)
val TvGlassBorder = Color(0x20FFFFFF)
val TvGlassHighlight = Color(0x33FFFFFF)

val TvPurple = Color(0xFFA855F7)
val TvPurpleDeep = Color(0xFF9333EA)
val TvPurpleLight = Color(0xFFC084FC)
val TvPurpleGlow = Color(0x44A855F7)

val TvTextPrimary = Color(0xFFFFFFFF)
val TvTextSecondary = Color(0xFFA0A0AE)
val TvTextMuted = Color(0xFF6B6B7A)

val TvColorScheme = darkColorScheme(
    primary = TvPurple,
    onPrimary = Color.White,
    primaryContainer = TvPurpleDeep,
    onPrimaryContainer = Color.White,
    surface = TvSurface,
    onSurface = TvTextPrimary,
    background = TvBg,
    onBackground = TvTextPrimary
)
