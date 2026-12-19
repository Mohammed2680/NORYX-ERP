package com.debts.android.coreledger.ui

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.dp

/**
 * Lightweight bundled Material vector icons for the Phase 2 Core Ledger screens.
 * Keeps the APK small and avoids pulling the multi-megabyte material-icons-extended artifact.
 */
object CoreLedgerIcons {
    private fun buildIcon(name: String, autoMirror: Boolean = false, pathData: String): ImageVector =
        ImageVector.Builder(
            name = name,
            defaultWidth = 24.dp,
            defaultHeight = 24.dp,
            viewportWidth = 24f,
            viewportHeight = 24f,
            autoMirror = autoMirror
        ).apply {
            path(fill = SolidColor(Color.Black)) {
                parseSvgPath(pathData)
            }
        }.build()

    // Simple Material SVG path helper supporting M, L, H, V, C, Q, Z (absolute & relative).
    private fun androidx.compose.ui.graphics.vector.PathBuilder.parseSvgPath(d: String) {
        val tokens = Regex("[MmLlHhVvCcZz]|-?\\d*\\.?\\d+").findAll(d).map { it.value }.toList()
        var i = 0
        var cmd = ' '
        var cx = 0f
        var cy = 0f
        var sx = 0f
        var sy = 0f
        fun nextF() = tokens[i++].toFloat()
        while (i < tokens.size) {
            val t = tokens[i]
            if (t.length == 1 && t[0].isLetter()) {
                cmd = t[0]
                i++
            }
            when (cmd) {
                'M' -> { cx = nextF(); cy = nextF(); sx = cx; sy = cy; moveTo(cx, cy); cmd = 'L' }
                'm' -> { cx += nextF(); cy += nextF(); sx = cx; sy = cy; moveTo(cx, cy); cmd = 'l' }
                'L' -> { cx = nextF(); cy = nextF(); lineTo(cx, cy) }
                'l' -> { cx += nextF(); cy += nextF(); lineTo(cx, cy) }
                'H' -> { cx = nextF(); lineTo(cx, cy) }
                'h' -> { cx += nextF(); lineTo(cx, cy) }
                'V' -> { cy = nextF(); lineTo(cx, cy) }
                'v' -> { cy += nextF(); lineTo(cx, cy) }
                'C' -> {
                    val x1 = nextF(); val y1 = nextF()
                    val x2 = nextF(); val y2 = nextF()
                    cx = nextF(); cy = nextF()
                    curveTo(x1, y1, x2, y2, cx, cy)
                }
                'c' -> {
                    val x1 = cx + nextF(); val y1 = cy + nextF()
                    val x2 = cx + nextF(); val y2 = cy + nextF()
                    cx += nextF(); cy += nextF()
                    curveTo(x1, y1, x2, y2, cx, cy)
                }
                'Z', 'z' -> { close(); cx = sx; cy = sy }
                else -> i++
            }
        }
    }

    val ArrowUpward: ImageVector by lazy {
        buildIcon("ArrowUpward", pathData = "M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z")
    }

    val ArrowDownward: ImageVector by lazy {
        buildIcon("ArrowDownward", pathData = "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z")
    }

    val ReceiptLong: ImageVector by lazy {
        buildIcon(
            "ReceiptLong",
            autoMirror = true,
            pathData = "M19.5 3.5L18 2l-1.5 1.5L15 2l-1.5 1.5L12 2l-1.5 1.5L9 2 7.5 3.5 6 2v14H3v3c0 1.66 1.34 3 3 3h12c1.66 0 3-1.34 3-3V2l-1.5 1.5zM19 19c0 .55-.45 1-1 1s-1-.45-1-1v-3H8V5h11v14zM9 7h6v2H9V7zm0 3h6v2H9v-2zm7-3h2v2h-2V7zm0 3h2v2h-2v-2z"
        )
    }

    val VerifiedUser: ImageVector by lazy {
        buildIcon(
            "VerifiedUser",
            pathData = "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
        )
    }

    val Verified: ImageVector by lazy {
        buildIcon(
            "Verified",
            pathData = "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"
        )
    }

    val Sync: ImageVector by lazy {
        buildIcon(
            "Sync",
            pathData = "M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"
        )
    }

    val LightMode: ImageVector by lazy {
        buildIcon(
            "LightMode",
            pathData = "M6.76 4.84l-1.8-1.79-1.41 1.41 1.79 1.79 1.42-1.41zM4 10.5H1v2h3v-2zm9-9.95h-2V3.5h2V.55zm7.45 3.91l-1.41-1.41-1.79 1.79 1.41 1.41 1.79-1.79zm-3.21 13.7l1.79 1.8 1.41-1.41-1.8-1.79-1.4 1.4zM20 10.5v2h3v-2h-3zm-8-5c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm-1 16.95h2V19.5h-2v2.95zm-7.45-3.91l1.41 1.41 1.79-1.8-1.41-1.41-1.79 1.8z"
        )
    }

    val DarkMode: ImageVector by lazy {
        buildIcon(
            "DarkMode",
            pathData = "M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"
        )
    }

    val SwapHoriz: ImageVector by lazy {
        buildIcon(
            "SwapHoriz",
            pathData = "M6.99 11L3 15l3.99 4v-3H14v-2H6.99v-3zM21 9l-3.99-4v3H10v2h7.01v3L21 9z"
        )
    }

    val Group: ImageVector by lazy {
        buildIcon(
            "Group",
            pathData = "M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"
        )
    }

    val GroupOutlined: ImageVector by lazy {
        buildIcon(
            "GroupOutlined",
            pathData = "M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z"
        )
    }

    val AddCard: ImageVector by lazy {
        buildIcon(
            "AddCard",
            pathData = "M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h10v-2H4v-6h18V6c0-1.11-.89-2-2-2zm0 4H4V6h16v2zm4 9v2h-3v3h-2v-3h-3v-2h3v-3h2v3h3z"
        )
    }

    val Payments: ImageVector by lazy {
        buildIcon(
            "Payments",
            pathData = "M19 14V6c0-1.1-.9-2-2-2H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zm-9-1c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm13-6v11c0 1.1-.9 2-2 2H4v-2h17V7h2z"
        )
    }

    val PersonAdd: ImageVector by lazy {
        buildIcon(
            "PersonAdd",
            pathData = "M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
        )
    }

    val Sort: ImageVector by lazy {
        buildIcon(
            "Sort",
            autoMirror = true,
            pathData = "M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"
        )
    }

    val Chat: ImageVector by lazy {
        buildIcon(
            "Chat",
            autoMirror = true,
            pathData = "M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"
        )
    }

    val Wallet: ImageVector by lazy {
        buildIcon(
            "Wallet",
            pathData = "M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"
        )
    }

    val WalletOutlined: ImageVector by lazy {
        buildIcon(
            "WalletOutlined",
            pathData = "M21 7.28V5c0-1.1-.9-2-2-2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-2.28c.59-.35 1-.98 1-1.72V9c0-.74-.41-1.37-1-1.72zM20 9v6h-7V9h7zM5 19V5h14v2h-6c-1.1 0-2 .9-2 2v6c0 1.1.9 2 2 2h6v2H5z"
        )
    }

    val Store: ImageVector by lazy {
        buildIcon(
            "Store",
            pathData = "M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"
        )
    }

    val StoreOutlined: ImageVector by lazy {
        buildIcon(
            "StoreOutlined",
            pathData = "M18.36 9l.6 3H5.04l.6-3h12.72M20 4H4v2h16V4zm0 3H4l-1 5v2h1v6h10v-6h4v6h2v-6h1v-2l-1-5zM6 18v-4h6v4H6z"
        )
    }

    val Download: ImageVector by lazy {
        buildIcon(
            "Download",
            pathData = "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"
        )
    }

    val Warning: ImageVector by lazy {
        buildIcon(
            "Warning",
            pathData = "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"
        )
    }

    val Lock: ImageVector by lazy {
        buildIcon(
            "Lock",
            pathData = "M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"
        )
    }

    val Inventory: ImageVector by lazy {
        buildIcon(
            "Inventory",
            pathData = "M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-5 12H9v-2h6v2zm5-7H4V4h16v3z"
        )
    }

    val Delete: ImageVector by lazy {
        buildIcon(
            "Delete",
            pathData = "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"
        )
    }
}

