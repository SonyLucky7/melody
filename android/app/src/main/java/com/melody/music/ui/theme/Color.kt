package com.melody.music.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color

// Editorial Dark Glass + Electric Acid-Lime Palette (v1.3.0)
// Pure obsidian canvas (#0B0B0F) with smoked glass surfaces and intentional acid-lime focal accents.
// ALWAYS pair MelodyPrimary (#D4F458) fills with MelodyOnPrimary (#0B0B0F) dark text/icons.
val MelodyPrimary = Color(0xFFD4F458) // Signature Electric Acid-Lime Accent
val MelodyPrimaryVariant = Color(0xFFBFE23E) // Pressed Acid-Lime
val MelodyPrimaryLight = Color(0xFFE4FA8A) // Highlight Lime
val MelodyPrimaryDark = Color(0xFF9EBC2E) // Deep Olive Lime
val MelodyPrimaryGlow = Color(0x28D4F458) // Soft Acid-Lime Glow
val MelodyOnPrimary = Color(0xFF0B0B0F) // Deep Obsidian text/icons on Acid-Lime fills

val MelodyBg = Color(0xFF0B0B0F) // Pure Obsidian Canvas
val MelodySurface = Color(0xFF15151C) // Smoked Frosted Surface
val MelodyCard = Color(0xFF181820) // Dark Editorial Card Surface
val MelodyCardSolid = Color(0xF517171E) // Elevated Sheet / Dialog Surface
val MelodyCardHover = Color(0xFF22222C)
val MelodyCardActive = Color(0xFF282834)

val MelodyGlassBorder = Color(0x18FFFFFF) // Hairline Specular Border (~9%)
val MelodyGlassHighlight = Color(0x29FFFFFF) // Top Edge Specular Rim (~16%)
val MelodyDockBg = Color(0xEB1A1A22) // Floating Capsule Bottom Pill Fill

val MelodyTextPrimary = Color(0xFFFFFFFF)
val MelodyTextSecondary = Color(0xFF9A9AA6) // Muted Neutral Cool Gray
val MelodyTextMuted = Color(0xFF646470) // Subtle Caption Gray
val MelodyDivider = Color(0x14FFFFFF)
val MelodyBorder = Color(0x1FFFFFFF)

// Semantic Accents
val MelodyEmerald = Color(0xFFD4F458)
val MelodyHeart = Color(0xFFD4F458) // Acid-Lime Active Heart
val MelodyOffline = Color(0xFFD4F458) // Acid-Lime Offline Indicator

// Editorial Hero Card Pastel & Acid-Lime Gradients (Matching Reference Mockup)
val HeroLilacStart = Color(0xFFD8B4FE)
val HeroLilacEnd = Color(0xFFB382F5)
val HeroLimeStart = Color(0xFFD4F458)
val HeroLimeEnd = Color(0xFFB4D936)
val HeroStoneStart = Color(0xFFE6DED4)
val HeroStoneEnd = Color(0xFFCBBBA9)
val HeroSlateStart = Color(0xFFCBD5E1)
val HeroSlateEnd = Color(0xFF9EB0C8)
val HeroRoseStart = Color(0xFFF2C1D6)
val HeroRoseEnd = Color(0xFFD796B4)

// Browse Category Cards (Clean Architectural Dark Graphite)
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
