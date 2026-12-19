package com.debts.android

import android.content.Context
import android.util.Log
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Optional disk cache for known CDN resources; WebView remains the source for first load. */
class CachingWebViewClient(context: Context) : WebViewClient() {
    var onPageCommitVisibleCallback: ((WebView, String) -> Unit)? = null

    private val cacheDir = File(context.cacheDir, "cdn_cache").apply { mkdirs() }
    private val cacheLock = Any()
    private val maxResourceBytes = 4L * 1024L * 1024L
    private val maxCacheBytes = 32L * 1024L * 1024L

    private val cachedHosts = setOf(
        "cdnjs.cloudflare.com",
        "cdn.jsdelivr.net",
        "fonts.googleapis.com",
        "fonts.gstatic.com",
        "www.gstatic.com"
    )

    private val pendingDownloads: MutableSet<String> =
        java.util.Collections.synchronizedSet(mutableSetOf())

    private val cacheExecutor: ExecutorService = Executors.newSingleThreadExecutor { runnable ->
        Thread(runnable, "DebtixCdnCache").apply { isDaemon = true }
    }

    override fun onPageCommitVisible(view: WebView, url: String) {
        super.onPageCommitVisible(view, url)
        onPageCommitVisibleCallback?.invoke(view, url)
    }

    override fun shouldInterceptRequest(
        view: WebView,
        request: WebResourceRequest
    ): WebResourceResponse? {
        val url = request.url ?: return super.shouldInterceptRequest(view, request)
        if (request.method != "GET" || url.host !in cachedHosts) {
            return super.shouldInterceptRequest(view, request)
        }

        val cacheFile = fileFor(url.toString())
        if (cacheFile.exists() && cacheFile.length() > 0) {
            return try {
                cacheFile.setLastModified(System.currentTimeMillis())
                WebResourceResponse(
                    mimeTypeFor(url.toString()),
                    "UTF-8",
                    cacheFile.inputStream()
                )
            } catch (_: Exception) {
                super.shouldInterceptRequest(view, request)
            }
        }

        cacheInBackground(url.toString())
        return super.shouldInterceptRequest(view, request)
    }

    private fun cacheInBackground(urlString: String) {
        if (!pendingDownloads.add(urlString)) return
        cacheExecutor.execute {
            var connection: HttpURLConnection? = null
            try {
                connection = URL(urlString).openConnection() as HttpURLConnection
                connection.connectTimeout = 8000
                connection.readTimeout = 15000
                connection.instanceFollowRedirects = true
                if (connection.responseCode in 200..299) {
                    val declaredLength = connection.contentLength.toLong()
                    if (declaredLength <= maxResourceBytes || declaredLength < 0L) {
                        val destination = fileFor(urlString)
                        val temporary = File(cacheDir, ".${destination.name}.tmp")
                        try {
                            val copied = connection.inputStream.use { input ->
                                temporary.outputStream().use { output ->
                                    copyLimited(input, output, maxResourceBytes)
                                }
                            }
                            if (copied in 1..maxResourceBytes) {
                                synchronized(cacheLock) {
                                    if (temporary.renameTo(destination)) {
                                        evictIfNeeded(destination)
                                    } else {
                                        temporary.delete()
                                    }
                                }
                            } else {
                                temporary.delete()
                            }
                        } catch (e: Exception) {
                            temporary.delete()
                            Log.w("CachingWebViewClient", "تعذر حفظ نسخة محلية من $urlString", e)
                        }
                    }
                }
            } catch (_: Exception) {
                // Optional cache failure must never block the WebView request.
            } finally {
                connection?.disconnect()
                pendingDownloads.remove(urlString)
            }
        }
    }

    private fun copyLimited(input: java.io.InputStream, output: java.io.OutputStream, limit: Long): Long {
        val buffer = ByteArray(16 * 1024)
        var total = 0L
        while (true) {
            val read = input.read(buffer)
            if (read < 0) break
            total += read
            if (total > limit) return total
            output.write(buffer, 0, read)
        }
        return total
    }

    private fun evictIfNeeded(newest: File) {
        val files = cacheDir.listFiles { file -> file.isFile && !file.name.endsWith(".tmp") }?.toMutableList() ?: return
        var total = files.sumOf { it.length() }
        if (total <= maxCacheBytes) return
        val protectedSince = System.currentTimeMillis() - 60_000L
        files.sortBy { it.lastModified() }
        for (file in files) {
            if (total <= maxCacheBytes || file == newest || file.lastModified() >= protectedSince) continue
            val size = file.length()
            if (file.delete()) total -= size
        }
    }

    fun close() {
        cacheExecutor.shutdownNow()
        pendingDownloads.clear()
    }

    private fun fileFor(url: String): File {
        val digest = MessageDigest.getInstance("MD5").digest(url.toByteArray())
        val name = digest.joinToString("") { "%02x".format(it) }
        return File(cacheDir, name)
    }

    private fun mimeTypeFor(url: String): String = when {
        url.endsWith(".css") -> "text/css"
        url.endsWith(".js") -> "application/javascript"
        url.endsWith(".woff2") -> "font/woff2"
        url.endsWith(".woff") -> "font/woff"
        url.endsWith(".ttf") -> "font/ttf"
        url.contains("css2") -> "text/css"
        else -> "application/octet-stream"
    }
}
