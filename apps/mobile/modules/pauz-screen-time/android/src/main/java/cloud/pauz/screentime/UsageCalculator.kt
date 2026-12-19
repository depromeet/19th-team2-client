package cloud.pauz.screentime

import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.os.Build
import android.os.Process

/** 오늘 각 앱이 화면 앞에 떠 있던 시간을 사용 이벤트로 계산한다 */
object UsageCalculator {
  // 시작 시각 전에 이미 열려 있던 앱도 잡기 위해 조금 앞부터 읽는다
  private const val LOOKBACK_MS = 6 * 60 * 60 * 1000L

  fun hasAccess(context: Context): Boolean {
    val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
    val op = AppOpsManager.OPSTR_GET_USAGE_STATS
    val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      appOps.unsafeCheckOpNoThrow(op, Process.myUid(), context.packageName)
    } else {
      @Suppress("DEPRECATION")
      appOps.checkOpNoThrow(op, Process.myUid(), context.packageName)
    }
    return mode == AppOpsManager.MODE_ALLOWED
  }

  /** 패키지별로 [from, to] 사이에 앞에 떠 있던 시간 (ms) */
  fun foregroundMillis(
    context: Context,
    froms: Map<String, Long>,
    to: Long = System.currentTimeMillis(),
  ): Map<String, Long> {
    if (froms.isEmpty() || !hasAccess(context)) return emptyMap()
    val manager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
    val earliest = froms.values.min()
    val events = manager.queryEvents(earliest - LOOKBACK_MS, to)
    // 한 앱이 여러 화면(Activity)을 겹쳐 띄울 수 있어, 앱은 열린 화면이 하나라도 있으면 앞에 있는 것으로 본다.
    // 새 화면이 열린 뒤에 이전 화면의 STOPPED가 오는 경우가 흔해서 앱 단위로 닫으면 사용 시간이 끊긴다
    val openSince = HashMap<String, Long>()
    val openActivities = HashMap<String, MutableSet<String>>()
    val total = HashMap<String, Long>()
    val event = UsageEvents.Event()

    fun close(pkg: String, at: Long) {
      openActivities.remove(pkg)
      val start = openSince.remove(pkg) ?: return
      val from = froms[pkg] ?: return
      val clipped = minOf(at, to) - maxOf(start, from)
      if (clipped > 0) total[pkg] = (total[pkg] ?: 0L) + clipped
    }

    while (events.hasNextEvent()) {
      events.getNextEvent(event)
      val pkg = event.packageName
      val activity = event.className ?: ""
      when (event.eventType) {
        UsageEvents.Event.ACTIVITY_RESUMED -> if (pkg in froms) {
          openActivities.getOrPut(pkg) { mutableSetOf() }.add(activity)
          if (pkg !in openSince) openSince[pkg] = event.timeStamp
        }
        UsageEvents.Event.ACTIVITY_PAUSED,
        UsageEvents.Event.ACTIVITY_STOPPED -> if (pkg in froms) {
          val open = openActivities[pkg]
          open?.remove(activity)
          if (open.isNullOrEmpty()) close(pkg, event.timeStamp)
        }
        // 화면이 꺼지면 열려 있던 앱은 모두 멈춘 것으로 본다
        UsageEvents.Event.SCREEN_NON_INTERACTIVE,
        UsageEvents.Event.DEVICE_SHUTDOWN ->
          openSince.keys.toList().forEach { close(it, event.timeStamp) }
      }
    }
    // 지금 앞에 떠 있는 앱은 지금까지 쓴 것으로 센다
    openSince.keys.toList().forEach { close(it, to) }
    return froms.keys.associateWith { total[it] ?: 0L }
  }
}
