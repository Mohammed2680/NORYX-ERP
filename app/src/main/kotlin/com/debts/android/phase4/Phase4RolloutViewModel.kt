package com.debts.android.phase4

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.debts.android.coreledger.data.ComposeMigrationFlags
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class Phase4RolloutUiState(
    val rollout: ComposeMigrationFlags.RolloutState = ComposeMigrationFlags.RolloutState(),
    val qaReport: Phase4ParityQaRunner.QaReport? = null,
    val isRunningQa: Boolean = false,
    val message: String? = null
)

class Phase4RolloutViewModel(application: Application) : AndroidViewModel(application) {
    private val _uiState = MutableStateFlow(
        Phase4RolloutUiState(rollout = ComposeMigrationFlags.snapshot(application))
    )
    val uiState: StateFlow<Phase4RolloutUiState> = _uiState.asStateFlow()

    fun refreshFlags() {
        _uiState.update { it.copy(rollout = ComposeMigrationFlags.snapshot(getApplication())) }
    }

    fun setModuleEnabled(module: ComposeMigrationFlags.RolloutModule, enabled: Boolean, english: Boolean) {
        ComposeMigrationFlags.setModuleEnabled(getApplication(), module, enabled)
        _uiState.update {
            it.copy(
                rollout = ComposeMigrationFlags.snapshot(getApplication()),
                message = if (english) {
                    "Updated ${module.name} rollout flag: ${if (enabled) "ON" else "OFF"}"
                } else {
                    "تم تحديث علم ${module.name}: ${if (enabled) "مفعّل" else "مغلق"}"
                }
            )
        }
    }

    fun rollbackAll(english: Boolean, reason: String = "manual_qa_rollback") {
        ComposeMigrationFlags.rollbackAllToLegacy(getApplication(), reason = reason)
        _uiState.update {
            it.copy(
                rollout = ComposeMigrationFlags.snapshot(getApplication()),
                message = if (english) {
                    "Rolled back all Compose flags to legacy WebView/JS"
                } else {
                    "تم التراجع الفوري وإغلاق جميع أعلام Compose والعودة لواجهة WebView"
                }
            )
        }
    }

    fun runParityQa(defaultCurrencyCode: String, english: Boolean) {
        if (_uiState.value.isRunningQa) return
        viewModelScope.launch(Dispatchers.IO) {
            _uiState.update { it.copy(isRunningQa = true) }
            val report = Phase4ParityQaRunner(getApplication()).runAll(
                defaultCurrencyCode = defaultCurrencyCode,
                recordInFlags = true
            )
            _uiState.update {
                it.copy(
                    isRunningQa = false,
                    qaReport = report,
                    rollout = ComposeMigrationFlags.snapshot(getApplication()),
                    message = if (english) {
                        "Parity QA done: ${report.passCount} pass, ${report.warnCount} warn, ${report.failCount} fail"
                    } else {
                        "اكتمل فحص التطابق: ${report.passCount} ناجح، ${report.warnCount} تنبيه، ${report.failCount} فشل"
                    }
                )
            }
        }
    }

    fun clearMessage() {
        _uiState.update { it.copy(message = null) }
    }
}
