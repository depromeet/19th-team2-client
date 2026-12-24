package cloud.pauz.screentime

import android.content.Context
import org.json.JSONObject
import java.text.NumberFormat
import java.util.Calendar
import java.util.Locale

/** JS가 넘긴 감시 설정. 앱이 꺼져도 서비스가 읽을 수 있게 SharedPreferences에 둔다 */
data class MonitoredApp(
  val id: String,
  val name: String,
  val intervalMinutes: Int,
  /** 앱을 등록하거나 알림 주기를 바꾼 시각 (ms). 그 전에 이미 지난 알림은 보내지 않는다 */
  val intervalSetAt: Long,
  val url: String,
)

data class MonitorConfig(
  val apps: List<MonitoredApp>,
  val hourlyWage: Int,
  val title: String,
  val body: String,
) {
  companion object {
    private const val PREFS = "pauz_screen_time"
    private const val KEY_CONFIG = "config"
    private const val KEY_INTERVAL_SET_AT = "intervalSetAt"

    fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun save(context: Context, json: String) {
      val config = JSONObject(json) // 잘못된 값은 여기서 바로 실패시킨다
      val before = load(context)?.apps.orEmpty().associateBy { it.id }
      val apps = config.getJSONArray("apps")
      for (i in 0 until apps.length()) {
        val app = apps.getJSONObject(i)
        // 앱으로 돌아올 때마다 같은 설정이 다시 오므로, 새 앱이거나 주기가 바뀐 때만 시각을 새로 적는다
        val same = before[app.getString("id")]
          ?.takeIf { it.intervalMinutes == app.getInt("intervalMinutes") }
        app.put(KEY_INTERVAL_SET_AT, same?.intervalSetAt ?: System.currentTimeMillis())
      }
      prefs(context).edit().putString(KEY_CONFIG, config.toString()).apply()
    }

    fun clear(context: Context) = prefs(context).edit().remove(KEY_CONFIG).apply()

    fun load(context: Context): MonitorConfig? {
      val raw = prefs(context).getString(KEY_CONFIG, null) ?: return null
      return runCatching {
        val json = JSONObject(raw)
        val apps = json.getJSONArray("apps")
        MonitorConfig(
          apps = (0 until apps.length()).map { i ->
            val app = apps.getJSONObject(i)
            MonitoredApp(
              id = app.getString("id"),
              name = app.getString("name"),
              intervalMinutes = app.getInt("intervalMinutes"),
              // 앱을 업데이트한 직후에는 이전 버전이 저장한 설정일 수 있다
              intervalSetAt = app.optLong(KEY_INTERVAL_SET_AT, 0L),
              url = app.getString("url"),
            )
          },
          hourlyWage = json.getInt("hourlyWage"),
          title = json.getString("title"),
          body = json.getString("body"),
        )
      }.getOrNull()
    }

    fun startOfToday(): Long = Calendar.getInstance().apply {
      set(Calendar.HOUR_OF_DAY, 0)
      set(Calendar.MINUTE, 0)
      set(Calendar.SECOND, 0)
      set(Calendar.MILLISECOND, 0)
    }.timeInMillis

    fun todayKey(): String {
      val c = Calendar.getInstance()
      return "${c.get(Calendar.YEAR)}-${c.get(Calendar.DAY_OF_YEAR)}"
    }

    /** 앱 화면과 같은 표기: 1시간 30분, 45분 */
    fun formatDuration(minutes: Int): String {
      val h = minutes / 60
      val m = minutes % 60
      return when {
        h > 0 && m > 0 -> "${h}시간 ${m}분"
        h > 0 -> "${h}시간"
        else -> "${m}분"
      }
    }

    /** 알림 금액 표기 (Figma push: 10,320원) */
    fun formatMoney(minutes: Int, hourlyWage: Int): String {
      val won = Math.round(minutes * hourlyWage / 60.0)
      return "${NumberFormat.getNumberInstance(Locale.KOREA).format(won)}원"
    }
  }
}
