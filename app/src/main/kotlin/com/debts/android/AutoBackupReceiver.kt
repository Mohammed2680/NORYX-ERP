package com.debts.android

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.util.Log
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope
import com.google.android.gms.tasks.Tasks
import com.google.firebase.auth.FirebaseAuth
import java.util.concurrent.Executors

/** Runs a best-effort backup every 12 hours without touching the local data. */
class AutoBackupReceiver : BroadcastReceiver() {
    companion object {
        private const val TAG = "DebtixAutoBackup"
        private const val ACTION = "com.debts.android.AUTO_BACKUP_12H"
        private const val REQUEST_CODE = 12012
        private const val INTERVAL_MS = 12L * 60L * 60L * 1000L
        private const val DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file"

        fun schedule(context: Context) {
            val alarm = context.getSystemService(AlarmManager::class.java) ?: return
            val intent = Intent(context, AutoBackupReceiver::class.java).setAction(ACTION)
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            val pending = PendingIntent.getBroadcast(context, REQUEST_CODE, intent, flags)
            val first = System.currentTimeMillis() + INTERVAL_MS
            alarm.cancel(pending)
            alarm.setInexactRepeating(AlarmManager.RTC_WAKEUP, first, INTERVAL_MS, pending)
            Log.i(TAG, "scheduled intervalHours=12")
        }

        fun cancel(context: Context) {
            val alarm = context.getSystemService(AlarmManager::class.java) ?: return
            val intent = Intent(context, AutoBackupReceiver::class.java).setAction(ACTION)
            val pending = PendingIntent.getBroadcast(
                context, REQUEST_CODE, intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            alarm.cancel(pending)
        }
    }

    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != ACTION && intent?.action != Intent.ACTION_BOOT_COMPLETED && intent?.action != Intent.ACTION_MY_PACKAGE_REPLACED && intent?.action != Intent.ACTION_LOCKED_BOOT_COMPLETED) return
        schedule(context.applicationContext)
        val pending = goAsync()
        Executors.newSingleThreadExecutor().execute {
            try { runBackup(context.applicationContext) }
            finally { pending.finish() }
        }
    }

    private fun runBackup(context: Context) {
        val uid = FirebaseAuth.getInstance().currentUser?.uid
        if (uid.isNullOrBlank()) {
            Log.i(TAG, "skip reason=no-auth")
            return
        }
        if (!hasInternet(context)) {
            Log.i(TAG, "skip reason=offline uid=${uid.take(8)}")
            return
        }
        val local = AutoBackupManager.createLocalSnapshot(context, uid) ?: return
        val json = local.file.readText(Charsets.UTF_8)
        try {
            val authorizationRequest = AuthorizationRequest.builder()
                .setRequestedScopes(listOf(Scope(DRIVE_SCOPE)))
                .build()
            val authorizationResult = Tasks.await(
                Identity.getAuthorizationClient(context).authorize(authorizationRequest)
            )
            if (authorizationResult.hasResolution() || authorizationResult.accessToken.isNullOrBlank()) {
                Log.i(TAG, "local-only reason=drive-authorization-required uid=${uid.take(8)}")
                return
            }
            val token = authorizationResult.accessToken ?: return
            val driveName = local.file.name
            val uploaded = DriveBackupHelper.uploadNewBackup(token, driveName, json)
            if (uploaded) {
                val prefix = "debtix-cloud-backup-auto-${uid.take(8)}-"
                val deleted = DriveBackupHelper.pruneAutoBackups(token, prefix, keep = 5)
                Log.i(TAG, "drive-success uid=${uid.take(8)} file=$driveName sha256=${local.sha256.take(12)} pruned=$deleted")
            } else Log.w(TAG, "drive-failed uid=${uid.take(8)} file=$driveName")
        } catch (e: Exception) {
            Log.w(TAG, "drive-error uid=${uid.take(8)} error=${e::class.java.simpleName}")
        }
    }

    private fun hasInternet(context: Context): Boolean {
        val cm = context.getSystemService(ConnectivityManager::class.java) ?: return false
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }
}
