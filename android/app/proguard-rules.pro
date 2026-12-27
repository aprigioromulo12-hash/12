# ProGuard rules for Luna Nocturno (br.com.noctv12.cerebroreal)
-keep class br.com.noctv12.cerebroreal.** { *; }
-keep class * extends android.app.Activity
-keep class * extends android.app.Application
-keep class * extends android.app.Service
-keep class * extends android.content.BroadcastReceiver
-keep class * extends android.content.ContentProvider
-keep class androidx.** { *; }
-keep class kotlin.Metadata { *; }
-keepclasseswithmembernames class * {
    native <methods>;
}
