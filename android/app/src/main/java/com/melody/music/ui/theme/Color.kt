package com.melody.music.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color

// Pure Monochrome Smoked-Glass iOS Palette (Obsidian Charcoal + Ceramic White)
// ZERO neon purple, pink, cyan, or gold — album artwork is the only source of color.
val MelodyPrimary = Color(0xFFFFFFFF) // Pure Ceramic White Accent
val MelodyPrimaryVariant = Color(0xFFE4E4E7) // Brushed Silver
val MelodyPrimaryLight = Color(0xFFF4F4F5) // Soft Titanium White
val MelodyPrimaryDark = Color(0xFFA1A1AA) // Muted Silver
val MelodyPrimaryGlow = Color(0x18FFFFFF) // Whisper Specular Sheen
val MelodyOnPrimary = Color(0xFF09090B) // Deep Obsidian text/icons on white buttons

val MelodyBg = Color(0xFF09090B) // Pure Obsidian Charcoal Canvas
val MelodySurface = Color(0xCC141417) // Smoked Frosted Glass Surface
val MelodyCard = Color(0x14FFFFFF) // Airy Smoked Glass Card Fill (~8% white)
val MelodyCardSolid = Color(0xEB18181B) // Elevated Smoked Sheet/Dialog Surface
val MelodyCardHover = Color(0x20FFFFFF)
val MelodyCardActive = Color(0x29FFFFFF)

val MelodyGlassBorder = Color(0x1AFFFFFF) // Hairline Specular Border (~10%)
val MelodyGlassHighlight = Color(0x2BFFFFFF) // Top Edge Specular Rim (~17%)
val MelodyDockBg = Color(0xEB141417) // Floating iOS Capsule Dock Fill

val MelodyTextPrimary = Color(0xFFFFFFFF)
val MelodyTextSecondary = Color(0xFFA1A1AA) // Neutral Apple Zinc-400
val MelodyTextMuted = Color(0xFF71717A) // Neutral Apple Zinc-500
val MelodyDivider = Color(0x14FFFFFF)
val MelodyBorder = Color(0x1EFFFFFF)

// Monochrome Semantic Accents
val MelodyEmerald = Color(0xFFE4E4E7) // Clean Silver Status
val MelodyHeart = Color(0xFFFFFFFF) // Crisp Ceramic White Heart
val MelodyOffline = Color(0xFFD4D4D8) // Clean Silver Offline Indicator

// Browse Category Cards (Architectural Monochrome Tonal Graphite)
val GenrePop = Color(0xFF1A1A1E)
val GenreHipHop = Color(0xFF212126)
val GenreIndie = Color(0xFF18181C)
val GenreRock = Color(0xFF232328)
val GenreChill = Color(0xFF1C1C21)
val GenreDance = Color(0xFF25252B)
val GenreBollywood = Color(0xFF1B1B20)
val GenreRnb = Color(0xFF222227)

val MelodyColorScheme = darkColorScheme(
    primary = MelodyPrimary,
    onPrimary = MelodyOnPrimary,
    primaryContainer = MelodyPrimaryVariant,
    onPrimaryContainer = MelodyOnPrimary,
    surface = MelodyCardSolid,
    onSurface = MelodyTextPrimary,
    background = MelodyBg,
    onBackground = MelodyTextPrimary,
    surfaceVariant = Color(0xFF18181B),
    onSurfaceVariant = MelodyTextSecondary
)
