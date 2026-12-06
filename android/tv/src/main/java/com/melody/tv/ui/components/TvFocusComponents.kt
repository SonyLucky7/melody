package com.melody.tv.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.melody.tv.ui.theme.*

/**
 * D-Pad focusable surface container with smooth scale & glowing Melody Purple focus border.
 */
@Composable
fun TvFocusableSurface(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(20.dp),
    containerColor: Color = TvCard,
    focusedColor: Color = TvCardFocused,
    scaleOnFocus: Float = 1.045f,
    content: @Composable BoxScope.(isFocused: Boolean) -> Unit
) {
    var isFocused by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(
        targetValue = if (isFocused) scaleOnFocus else 1f,
        animationSpec = tween(140),
        label = "tv_focus_scale"
    )

    Box(
        modifier = modifier
            .scale(scale)
            .onFocusChanged { isFocused = it.isFocused }
            .shadow(
                elevation = if (isFocused) 18.dp else 0.dp,
                shape = shape,
                ambientColor = TvPurple,
                spotColor = TvPurple
            )
            .clip(shape)
            .background(if (isFocused) focusedColor else containerColor)
            .border(
                width = if (isFocused) 2.5.dp else 1.dp,
                color = if (isFocused) TvPurpleLight else TvGlassBorder,
                shape = shape
            )
            .focusable()
            .clickable { onClick() }
    ) {
        content(isFocused)
    }
}

@Composable
fun TvFocusablePill(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    leadingIcon: ImageVector? = null
) {
    var isFocused by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(if (isFocused) 1.06f else 1f, tween(130), label = "pill_scale")
    val pillShape = RoundedCornerShape(50)

    Row(
        modifier = modifier
            .scale(scale)
            .onFocusChanged { isFocused = it.isFocused }
            .clip(pillShape)
            .background(
                when {
                    selected -> TvPurple
                    isFocused -> TvCardFocused
                    else -> TvCard
                }
            )
            .border(
                width = if (isFocused) 2.5.dp else 1.dp,
                color = when {
                    isFocused -> Color.White
                    selected -> TvPurpleLight
                    else -> TvGlassBorder
                },
                shape = pillShape
            )
            .focusable()
            .clickable { onClick() }
            .padding(horizontal = 20.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        if (leadingIcon != null) {
            Icon(
                imageVector = leadingIcon,
                contentDescription = null,
                tint = Color.White,
                modifier = Modifier.size(18.dp)
            )
        }
        Text(
            text = label,
            fontSize = 14.sp,
            fontWeight = if (selected || isFocused) FontWeight.Bold else FontWeight.SemiBold,
            color = if (selected || isFocused) Color.White else TvTextSecondary
        )
    }
}

@Composable
fun TvFocusableCircleButton(
    icon: ImageVector,
    contentDescription: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    size: Dp = 52.dp,
    iconSize: Dp = 24.dp,
    isPrimary: Boolean = false,
    isActive: Boolean = false
) {
    var isFocused by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(if (isFocused) 1.12f else 1f, tween(130), label = "circle_scale")

    Box(
        modifier = modifier
            .size(size)
            .scale(scale)
            .onFocusChanged { isFocused = it.isFocused }
            .shadow(
                elevation = if (isFocused || isPrimary) 16.dp else 0.dp,
                shape = CircleShape,
                ambientColor = TvPurple,
                spotColor = TvPurple
            )
            .clip(CircleShape)
            .background(
                when {
                    isPrimary -> if (isFocused) TvPurpleLight else TvPurple
                    isFocused -> TvCardFocused
                    isActive -> TvPurple.copy(alpha = 0.25f)
                    else -> Color(0xFF1D1D28)
                }
            )
            .border(
                width = if (isFocused) 2.5.dp else 1.dp,
                color = when {
                    isFocused -> Color.White
                    isPrimary -> TvPurpleLight
                    isActive -> TvPurple.copy(alpha = 0.6f)
                    else -> TvGlassBorder
                },
                shape = CircleShape
            )
            .focusable()
            .clickable { onClick() },
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = contentDescription,
            tint = when {
                isPrimary -> Color.White
                isActive -> TvPurpleLight
                else -> Color.White
            },
            modifier = Modifier.size(iconSize)
        )
    }
}
