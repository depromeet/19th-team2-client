package cloud.pauz.screentime

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** 기기를 다시 켜거나 앱을 업데이트해도 감시를 이어 간다 */
class BootReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (MonitorConfig.load(context) == null) return
    runCatching { UsageMonitorService.start(context) }
  }
}
