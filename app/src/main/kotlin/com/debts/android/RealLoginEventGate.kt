package com.debts.android

import java.util.concurrent.atomic.AtomicBoolean

/**
 * Process-scoped one-shot event. It is raised only by a completed Email/Password
 * or Google Firebase sign-in and is never reconstructed from auth.currentUser or
 * an Activity lifecycle callback.
 */
object RealLoginEventGate {
    private val pending = AtomicBoolean(false)

    fun mark() {
        pending.set(true)
    }

    fun consume(): Boolean = pending.compareAndSet(true, false)

    fun clear() {
        pending.set(false)
    }
}
