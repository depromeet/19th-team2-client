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
  /** 등록한 시각 (ms). 이때부터 사용 시간을 잰다 */
  val registeredAt: Long,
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

    fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun save(context: Context, json: String) {
      JSONObject(json) // 잘못된 값은 여기서 바로 실패시킨다
      prefs(context).edit().putString(KEY_CONFIG, json).apply()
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
              registeredAt = app.optLong("registeredAt", 0L),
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

  /** 오늘 이 앱을 재기 시작하는 시각. 오늘 등록한 앱은 등록한 때부터 잰다 */
  fun startFor(app: MonitoredApp): Long = maxOf(startOfToday(), app.registeredAt)
}
