package com.melody.music.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color

// Editorial Dark Glass + Melody Signature Purple Palette (v1.3.1)
// Obsidian canvas (#0B0B0F) with smoked glass surfaces and classic Melody Royal Purple accents.
// ALWAYS pair MelodyPrimary (#A855F7) fills with MelodyOnPrimary (Color.White) crisp white text/icons.
val MelodyPrimary = Color(0xFFA855F7) // Classic Melody Brand Purple
val MelodyPrimaryVariant = Color(0xFF9333EA) // Deep Royal Purple
val MelodyPrimaryLight = Color(0xFFC084FC) // Luminous Lavender (high-contrast text on obsidian)
val MelodyPrimaryDark = Color(0xFF7E22CE) // Rich Plum Purple
val MelodyPrimaryGlow = Color(0x38A855F7) // Soft Purple Glow
val MelodyOnPrimary = Color(0xFFFFFFFF) // Crisp Pure White text/icons on Purple fills

val MelodyBg = Color(0xFF0B0B0F) // Pure Obsidian Canvas
val MelodySurface = Color(0xFF15151C) // Smoked Frosted Surface
val MelodyCard = Color(0xFF181820) // Dark Editorial Card Surface
val MelodyCardSolid = Color(0xF517171E) // Elevated Sheet / Dialog Surface
val MelodyCardHover = Color(0xFF22222C)
val MelodyCardActive = Color(0xFF282834)

val MelodyGlassBorder = Color(0x1AFFFFFF) // Hairline Specular Border (~10%)
val MelodyGlassHighlight = Color(0x2BFFFFFF) // Top Edge Specular Rim (~17%)
val MelodyDockBg = Color(0xEE1A1A22) // Floating Capsule Bottom Pill Fill

val MelodyTextPrimary = Color(0xFFFFFFFF)
val MelodyTextSecondary = Color(0xFF9A9AA6) // Muted Neutral Cool Gray
val MelodyTextMuted = Color(0xFF646470) // Subtle Caption Gray
val MelodyDivider = Color(0x14FFFFFF)
val MelodyBorder = Color(0x1FFFFFFF)

// Semantic Accents
val MelodyEmerald = Color(0xFFA855F7)
val MelodyHeart = Color(0xFFA855F7) // Classic Melody Purple Heart
val MelodyOffline = Color(0xFFC084FC) // Luminous Lavender Offline Indicator

// Editorial Hero Card Pastel & Royal Violet Gradients
val HeroLilacStart = Color(0xFFD8B4FE)
val HeroLilacEnd = Color(0xFFB382F5)
val HeroVioletStart = Color(0xFFC4B5FD)
val HeroVioletEnd = Color(0xFFA78BFA)
val HeroStoneStart = Color(0xFFE6DED4)
val HeroStoneEnd = Color(0xFFCBBBA9)
val HeroSlateStart = Color(0xFFCBD5E1)
val HeroSlateEnd = Color(0xFF9EB0C8)
val HeroRoseStart = Color(0xFFF2C1D6)
val HeroRoseEnd = Color(0xFFD796B4)

// Browse Category Cards (Architectural Dark Graphite)
val GenrePop = Color(0xFF1A1A22)
val GenreHipHop = Color(0xFF20202A)
val GenreIndie = Color(0xFF181820)
val GenreRock = Color(0xFF22222C)
val GenreChill = Color(0xFF1C1C25)
val GenreDance = Color(0xFF24242F)
val GenreBollywood = Color(0xFF1B1B24)
val GenreRnb = Color(0xFF21212B)

val MelodyColorScheme = darkColorScheme(
    primary = MelodyPrimary,
    onPrimary = MelodyOnPrimary,
    primaryContainer = MelodyPrimaryVariant,
    onPrimaryContainer = MelodyOnPrimary,
    surface = MelodyCardSolid,
    onSurface = MelodyTextPrimary,
    background = MelodyBg,
    onBackground = MelodyTextPrimary,
    surfaceVariant = Color(0xFF181820),
    onSurfaceVariant = MelodyTextSecondary
)
