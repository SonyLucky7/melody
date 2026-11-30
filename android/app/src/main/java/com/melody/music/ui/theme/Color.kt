package com.melody.music.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color

// Clean iOS Liquid Glass Dark Palette (Apple System Purple + Obsidian Frosted Surfaces)
val MelodyPrimary = Color(0xFFBF5AF2) // Apple iOS Dark System Purple
val MelodyPrimaryVariant = Color(0xFF9F42D8) // Deep Amethyst
val MelodyPrimaryLight = Color(0xFFD896FF) // Soft Frosted Lavender
val MelodyPrimaryDark = Color(0xFF7D2BB3) // Rich Violet
val MelodyPrimaryGlow = Color(0x33BF5AF2) // 20% Ambient Amethyst Glow

val MelodyBg = Color(0xFF07080D) // Deep iOS Obsidian Canvas
val MelodySurface = Color(0xCC141620) // Translucent Frosted Glass Surface
val MelodyCard = Color(0x16FFFFFF) // Airy Frosted Glass Card Fill (~9% white)
val MelodyCardSolid = Color(0xE0181A24) // Elevated Frosted Dock/Sheet Surface
val MelodyCardHover = Color(0x22FFFFFF)
val MelodyCardActive = Color(0x2BFFFFFF)

val MelodyGlassBorder = Color(0x1FFFFFFF) // Specular Hairline Glass Border (~12%)
val MelodyGlassHighlight = Color(0x30FFFFFF) // Top Edge Specular Rim (~19%)
val MelodyDockBg = Color(0xD8161823) // Floating iOS Capsule Dock Fill

val MelodyTextPrimary = Color(0xFFFFFFFF)
val MelodyTextSecondary = Color(0xFFA2A7B5) // Crisp Cool-Tinted Secondary Text
val MelodyTextMuted = Color(0xFF6B7080)
val MelodyDivider = Color(0x1AFFFFFF)
val MelodyBorder = Color(0x20FFFFFF)

// Status & Special Accents (iOS System Semantics)
val MelodyEmerald = Color(0xFF30D158) // iOS System Green
val MelodyHeart = Color(0xFFFF375F) // iOS System Pink/Rose
val MelodyOffline = Color(0xFF64D2FF) // iOS System Cyan

// Browse Category Colors (Refined Low-Saturation Tones)
val GenrePop = Color(0xFF7D5BA6)
val GenreHipHop = Color(0xFFAA5B1B)
val GenreIndie = Color(0xFF4F7B38)
val GenreRock = Color(0xFFC43B4B)
val GenreChill = Color(0xFF3E6F88)
val GenreDance = Color(0xFFBA4E24)
val GenreBollywood = Color(0xFF2866B8)
val GenreRnb = Color(0xFFB3327A)

val MelodyColorScheme = darkColorScheme(
    primary = MelodyPrimary,
    onPrimary = Color.White,
    primaryContainer = MelodyPrimaryVariant,
    onPrimaryContainer = Color.White,
    surface = MelodyCardSolid,
    onSurface = MelodyTextPrimary,
    background = MelodyBg,
    onBackground = MelodyTextPrimary,
    surfaceVariant = Color(0xFF1A1C28),
    onSurfaceVariant = MelodyTextSecondary
)
