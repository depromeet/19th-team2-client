package cloud.pauz.screentime

import android.content.Intent
import android.net.Uri
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PauzScreenTimeModule : Module() {
  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("PauzScreenTime")

    Function("hasUsageAccess") { UsageCalculator.hasAccess(context) }

    /** 사용 정보 접근은 런타임 팝업이 없어 설정 화면에서 직접 켜야 한다 */
    Function("openUsageAccessSettings") {
      val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
        .setData(Uri.parse("package:${context.packageName}"))
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      runCatching { context.startActivity(intent) }.onFailure {
        // 일부 기기는 앱 지정 설정 화면이 없어 전체 목록으로 연다
        context.startActivity(
          Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        )
      }
    }

    AsyncFunction("getInstalledApps") { InstalledApps.list(context) }

    /** ids[i] 앱을 froms[i](ms)부터 지금까지 앞에 띄워 둔 시간 (분) */
    Function("getUsageMinutes") { ids: List<String>, froms: List<Double> ->
      val starts = ids.zip(froms.map { it.toLong() }).toMap()
      UsageCalculator.foregroundMillis(context, starts).mapValues { it.value / 60_000.0 }
    }

    Function("startMonitoring") { configJson: String ->
      MonitorConfig.save(context, configJson)
      UsageMonitorService.start(context)
    }

    Function("stopMonitoring") {
      MonitorConfig.clear(context)
      UsageMonitorService.stop(context)
    }

    /** 2.4.2 "오늘은 받지 않기" */
    Function("snoozeToday") { appId: String ->
      MonitorConfig.prefs(context).edit()
        .putBoolean("snooze_${MonitorConfig.todayKey()}_$appId", true)
        .apply()
    }
  }
}
