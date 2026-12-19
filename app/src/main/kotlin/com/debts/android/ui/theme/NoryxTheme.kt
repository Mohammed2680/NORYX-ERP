package com.debts.android.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.debts.android.R

// Exact NORYX brand tokens from app/src/main/assets/css/style.css
val NoryxNavy = Color(0xFF0B2A5B)
val NoryxNavyDark = Color(0xFF071C40)
val NoryxNavyLight = Color(0xFF143A78)
val NoryxMint = Color(0xFF8EF0B2)
val NoryxGreenDark = Color(0xFF1E9E5A)
val NoryxGreenDarker = Color(0xFF157A45)
val NoryxRed = Color(0xFFE5484D)
val NoryxAmber = Color(0xFFB98A00)

private val LightBackground = Color(0xFFF4F6FB)
private val LightCard = Color(0xFFFFFFFF)
private val LightText = Color(0xFF101828)
private val LightMuted = Color(0xFF6B7280)
private val LightBorder = Color(0xFFE7EAF0)
private val LightBlueBg = Color(0xFFE7EEFB)
private val LightGreenBg = Color(0xFFE4F9EC)
private val LightRedBg = Color(0xFFFDE8E8)
private val LightAmberBg = Color(0xFFFFF4D6)

private val DarkBackground = Color(0xFF0B1220)
private val DarkCard = Color(0xFF111A2E)
private val DarkInputBg = Color(0xFF18243A)
private val DarkText = Color(0xFFEDF1F8)
private val DarkMuted = Color(0xFF9AA5BA)
private val DarkBorder = Color(0xFF1E2A44)
private val DarkBlueBg = Color(0xFF132038)
private val DarkGreenBg = Color(0xFF0F2E1E)
private val DarkRedBg = Color(0xFF3A1620)
private val DarkAmberBg = Color(0xFF3A2E0C)

@Immutable
data class NoryxExtendedColors(
    val isDark: Boolean,
    val navy: Color,
    val navyDark: Color,
    val mint: Color,
    val positive: Color,
    val positiveText: Color,
    val positiveBg: Color,
    val danger: Color,
    val dangerBg: Color,
    val warning: Color,
    val warningBg: Color,
    val blueBg: Color,
    val border: Color,
    val muted: Color,
    val card: Color,
    val inputBg: Color,
    val heroStart: Color,
    val heroEnd: Color,
    val activeNavContainer: Color,
    val activeNavContent: Color
)

private val LightExtendedColors = NoryxExtendedColors(
    isDark = false,
    navy = NoryxNavy,
    navyDark = NoryxNavyDark,
    mint = NoryxMint,
    positive = NoryxGreenDark,
    positiveText = NoryxGreenDarker,
    positiveBg = LightGreenBg,
    danger = NoryxRed,
    dangerBg = LightRedBg,
    warning = NoryxAmber,
    warningBg = LightAmberBg,
    blueBg = LightBlueBg,
    border = LightBorder,
    muted = LightMuted,
    card = LightCard,
    inputBg = LightCard,
    heroStart = NoryxNavy,
    heroEnd = NoryxNavyDark,
    activeNavContainer = NoryxMint,
    activeNavContent = NoryxNavyDark
)

private val DarkExtendedColors = NoryxExtendedColors(
    isDark = true,
    navy = Color(0xFF23477F),
    navyDark = NoryxNavyDark,
    mint = NoryxMint,
    positive = NoryxMint,
    positiveText = NoryxMint,
    positiveBg = DarkGreenBg,
    danger = Color(0xFFFF7A7E),
    dangerBg = DarkRedBg,
    warning = Color(0xFFF5C94E),
    warningBg = DarkAmberBg,
    blueBg = DarkBlueBg,
    border = DarkBorder,
    muted = DarkMuted,
    card = DarkCard,
    inputBg = DarkInputBg,
    heroStart = NoryxNavyLight,
    heroEnd = Color(0xFF0A1D3B),
    activeNavContainer = NoryxMint,
    activeNavContent = NoryxNavyDark
)

val LocalNoryxColors = staticCompositionLocalOf { LightExtendedColors }

private val NoryxLightColorScheme = lightColorScheme(
    primary = NoryxNavy,
    onPrimary = Color.White,
    primaryContainer = LightBlueBg,
    onPrimaryContainer = NoryxNavy,
    secondary = NoryxGreenDark,
    onSecondary = Color.White,
    secondaryContainer = NoryxMint,
    onSecondaryContainer = NoryxNavyDark,
    tertiary = NoryxAmber,
    onTertiary = Color.White,
    background = LightBackground,
    onBackground = LightText,
    surface = LightCard,
    onSurface = LightText,
    surfaceVariant = LightBlueBg,
    onSurfaceVariant = LightMuted,
    error = NoryxRed,
    onError = Color.White,
    errorContainer = LightRedBg,
    onErrorContainer = NoryxRed,
    outline = LightBorder,
    outlineVariant = LightBorder
)

private val NoryxDarkColorScheme = darkColorScheme(
    primary = NoryxMint,
    onPrimary = NoryxNavyDark,
    primaryContainer = DarkBlueBg,
    onPrimaryContainer = DarkText,
    secondary = NoryxGreenDark,
    onSecondary = Color.White,
    secondaryContainer = NoryxMint,
    onSecondaryContainer = NoryxNavyDark,
    tertiary = Color(0xFFF5C94E),
    onTertiary = NoryxNavyDark,
    background = DarkBackground,
    onBackground = DarkText,
    surface = DarkCard,
    onSurface = DarkText,
    surfaceVariant = DarkInputBg,
    onSurfaceVariant = DarkMuted,
    error = Color(0xFFFF7A7E),
    onError = DarkRedBg,
    errorContainer = DarkRedBg,
    onErrorContainer = Color(0xFFFFB4B6),
    outline = DarkBorder,
    outlineVariant = DarkBorder
)

val CairoFontFamily = FontFamily(
    Font(R.font.cairo_regular, FontWeight.Normal),
    Font(R.font.cairo_medium, FontWeight.Medium),
    Font(R.font.cairo_semibold, FontWeight.SemiBold),
    Font(R.font.cairo_bold, FontWeight.Bold),
    Font(R.font.cairo_extrabold, FontWeight.ExtraBold),
    Font(R.font.cairo_black, FontWeight.Black)
)

val NoryxNumberFontFamily = FontFamily(
    Font(R.font.roboto_medium_numbers, FontWeight.Medium),
    Font(R.font.roboto_medium_numbers, FontWeight.Bold)
)

val NoryxTypography = Typography(
    displaySmall = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 30.sp,
        lineHeight = 38.sp
    ),
    headlineMedium = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 22.sp,
        lineHeight = 30.sp
    ),
    headlineSmall = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 18.sp,
        lineHeight = 26.sp
    ),
    titleLarge = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.ExtraBold,
        fontSize = 18.sp,
        lineHeight = 26.sp
    ),
    titleMedium = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 15.sp,
        lineHeight = 22.sp
    ),
    titleSmall = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 13.sp,
        lineHeight = 19.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 15.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Medium,
        fontSize = 11.5.sp,
        lineHeight = 17.sp
    ),
    labelLarge = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelMedium = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.Bold,
        fontSize = 12.sp,
        lineHeight = 16.sp
    ),
    labelSmall = TextStyle(
        fontFamily = CairoFontFamily,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
        lineHeight = 14.sp
    )
)

val NoryxShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun NoryxTheme(
    darkTheme: Boolean,
    english: Boolean = false,
    content: @Composable () -> Unit
) {
    val extended = if (darkTheme) DarkExtendedColors else LightExtendedColors
    val colorScheme = if (darkTheme) NoryxDarkColorScheme else NoryxLightColorScheme
    val direction = if (english) LayoutDirection.Ltr else LayoutDirection.Rtl

    CompositionLocalProvider(
        LocalNoryxColors provides extended,
        LocalLayoutDirection provides direction
    ) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = NoryxTypography,
            shapes = NoryxShapes,
            content = content
        )
    }
}

object NoryxThemeTokens {
    val colors: NoryxExtendedColors
        @Composable
        get() = LocalNoryxColors.current
}
