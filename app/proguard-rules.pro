# Project-specific R8 rules only.
# The JavaScript bridge is invoked by WebView using method names that are
# not visible to the Android call graph, so keep its class and API intact.
-keep class com.debts.android.AndroidBridge { *; }
-keepattributes RuntimeVisibleAnnotations,RuntimeInvisibleAnnotations,AnnotationDefault

# WorkManager persists the worker class name in WorkRequest data and may
# recreate it after process death. Keep only this concrete worker constructor.
-keep class com.debts.android.sync.PendingChangesWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
