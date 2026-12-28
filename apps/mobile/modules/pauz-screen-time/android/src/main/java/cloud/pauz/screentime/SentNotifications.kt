package cloud.pauz.screentime

import android.content.Context

/**
 * 보낸 미션 알림의 번호와 주기. 서비스는 앱(JS)이 꺼진 채로도 알림을 보내므로, 적어 두었다가 앱을 열 때 넘긴다.
 * 어떤 앱이었는지는 적지 않는다.
 */
object SentNotifications {
  private const val KEY = "sent_notifications"

  // 앱을 오래 열지 않아도 끝없이 쌓이지 않게 최근 것만 둔다
  private const val MAX = 200

  @Synchronized
  fun add(context: Context, id: String, intervalMinutes: Int) {
    val lines = (read(context) + "$id,$intervalMinutes").takeLast(MAX)
    MonitorConfig.prefs(context).edit().putString(KEY, lines.joinToString("\n")).apply()
  }

  @Synchronized
  fun take(context: Context): List<Pair<String, Int>> {
    val sent = read(context).mapNotNull { line ->
      val minutes = line.substringAfter(',').toIntOrNull() ?: return@mapNotNull null
      line.substringBefore(',') to minutes
    }
    if (sent.isNotEmpty()) MonitorConfig.prefs(context).edit().remove(KEY).apply()
    return sent
  }

  private fun read(context: Context): List<String> =
    MonitorConfig.prefs(context).getString(KEY, null)?.split("\n").orEmpty()
}
