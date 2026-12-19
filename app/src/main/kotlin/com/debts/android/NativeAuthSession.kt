package com.debts.android

import android.content.Context
import com.google.firebase.auth.FirebaseAuth

/**
 * Native session coordinator for the staged migration.
 *
 * Firebase remains the authentication source of truth. The existing
 * SharedPreferences UID mirror is updated through UserSession-compatible
 * paths so the sync service and old screens continue to identify the same
 * account.
 */
class NativeAuthSession(private val context: Context) {
    private val auth: FirebaseAuth = FirebaseAuth.getInstance()

    fun currentUserId(): String =
        auth.currentUser?.uid?.takeIf { it.isNotBlank() }
            ?: UserSession.currentUserId(context)

    fun currentEmail(): String = auth.currentUser?.email.orEmpty()

    fun isSignedIn(): Boolean = auth.currentUser != null

    fun observe(onChanged: (uid: String?) -> Unit): FirebaseAuth.AuthStateListener {
        val listener = FirebaseAuth.AuthStateListener { firebaseAuth ->
            onChanged(firebaseAuth.currentUser?.uid)
        }
        auth.addAuthStateListener(listener)
        return listener
    }

    fun removeObserver(listener: FirebaseAuth.AuthStateListener) {
        auth.removeAuthStateListener(listener)
    }

    fun signOut() {
        auth.signOut()
        UserSession.currentUserId(context)
    }
}
