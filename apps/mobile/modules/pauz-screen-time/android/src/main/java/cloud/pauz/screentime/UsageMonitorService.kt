package cloud.pauz.screentime

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import android.os.PowerManager
import java.util.UUID

/**
 * 4.1 미션 알림. 앱별 오늘 사용 시간이 알림 주기의 배수에 닿을 때마다 알림을 보낸다.
 * Android는 다른 앱 사용 시점을 알려 주는 콜백이 없어서, 화면이 켜져 있는 동안 주기적으로 확인한다.
 */
// start()가 Android 8 미만에서는 서비스를 띄우지 않는다
@android.annotation.TargetApi(Build.VERSION_CODES.O)
class UsageMonitorService : Service() {
  // 하루치 사용 이벤트를 읽어 무거울 수 있어, 앱 화면이 도는 메인 스레드와 나눈다
  private val thread = HandlerThread("pauz-usage-monitor").apply { start() }
  private val handler = Handler(thread.looper)
  private val tick = object : Runnable {
    override fun run() {
      runCatching { check() }
      handler.postDelayed(this, CHECK_EVERY_MS)
    }
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    ensureChannels(this)
    val notification = Notification.Builder(this, CHANNEL_STATUS)
      .setSmallIcon(applicationInfo.icon)
      .setContentTitle("사용 시간을 확인하고 있어요")
      .setContentText("정해 둔 시간이 되면 잠깐 멈추도록 알려드려요")
      .setOngoing(true)
      .setContentIntent(openAppIntent())
      .build()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(STATUS_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else {
      startForeground(STATUS_ID, notification)
    }
    handler.removeCallbacks(tick)
    handler.post(tick)
    return START_STICKY
  }

  override fun onDestroy() {
    handler.removeCallbacks(tick)
    thread.quitSafely()
    super.onDestroy()
  }

  private fun check() {
    val power = getSystemService(Context.POWER_SERVICE) as PowerManager
    if (!power.isInteractive) return
    val config = MonitorConfig.load(this) ?: return stopSelf()
    val startOfToday = MonitorConfig.startOfToday()
    val usage = UsageCalculator.foregroundMillis(this, config.apps.associate { it.id to startOfToday })
    // 오늘 등록하거나 주기를 바꾼 앱은 그 뒤에 쓴 시간도 재서, 그 전에 이미 지난 알림을 가려낸다
    val usageSinceSet = UsageCalculator.foregroundMillis(
      this,
      config.apps.filter { it.intervalSetAt > startOfToday }.associate { it.id to it.intervalSetAt },
    )
    val prefs = MonitorConfig.prefs(this)
    val day = MonitorConfig.todayKey()
    for (app in config.apps) {
      if (app.intervalMinutes <= 0) continue
      val used = usage[app.id] ?: continue
      val minutes = (used / 60_000L).toInt()
      // 하루 알림 수는 iOS와 같게 묶는다 (schedule.ts의 MAX_NOTIFICATIONS_PER_DAY)
      val times = minOf(minutes / app.intervalMinutes, MAX_NOTIFICATIONS_PER_DAY)
      val reachedMinutes = times * app.intervalMinutes
      val minutesBeforeSet = usageSinceSet[app.id]?.let { ((used - it) / 60_000L).toInt() } ?: 0
      if (reachedMinutes <= minutesBeforeSet) continue
      // 횟수가 아니라 마지막으로 알린 사용 시간을 기억해야, 오늘 중간에 알림 주기를 바꿔도 다음 배수에서 알린다
      val key = "notified_minutes_${day}_${app.id}"
      if (reachedMinutes <= prefs.getInt(key, 0)) continue
      prefs.edit().putInt(key, reachedMinutes).apply()
      notify(config, app, reachedMinutes)
    }
  }

  private fun notify(config: MonitorConfig, app: MonitoredApp, minutes: Int) {
    fun fill(template: String) = template
      .replace("{app}", app.name)
      .replace("{duration}", MonitorConfig.formatDuration(minutes))
      .replace("{money}", MonitorConfig.formatMoney(minutes, config.hourlyWage))
    // 보낸 알림과 누른 알림을 잇는 번호 (GA notification_id)
    val id = UUID.randomUUID().toString()
    val url = Uri.parse(app.url).buildUpon().appendQueryParameter("nid", id).build()
    val tap = Intent(Intent.ACTION_VIEW, url).setPackage(packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    val notification = Notification.Builder(this, CHANNEL_MISSION)
      .setSmallIcon(applicationInfo.icon)
      .setContentTitle(fill(config.title))
      .setContentText(fill(config.body))
      .setAutoCancel(true)
      .setCategory(Notification.CATEGORY_REMINDER)
      // 그룹이 없으면 시스템이 상태 알림과 한데 묶고, 묶음을 누르면 미션이 아니라 앱만 열린다
      .setGroup("pauz-mission-${app.id}")
      .setContentIntent(
        PendingIntent.getActivity(
          this,
          app.id.hashCode(),
          tap,
          PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        ),
      )
      .build()
    val manager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    manager.notify(app.id.hashCode(), notification)
    if (manager.areNotificationsEnabled()) SentNotifications.add(this, id, app.intervalMinutes)
  }

  private fun openAppIntent(): PendingIntent? {
    val launch = packageManager.getLaunchIntentForPackage(packageName) ?: return null
    return PendingIntent.getActivity(this, 0, launch, PendingIntent.FLAG_IMMUTABLE)
  }

  companion object {
    private const val CHECK_EVERY_MS = 30_000L
    private const val MAX_NOTIFICATIONS_PER_DAY = 48
    private const val STATUS_ID = 7301
    private const val CHANNEL_STATUS = "pauz-usage-status"
    private const val CHANNEL_MISSION = "pauz-mission"

    fun ensureChannels(context: Context) {
      val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      manager.createNotificationChannel(
        NotificationChannel(CHANNEL_STATUS, "사용 시간 확인", NotificationManager.IMPORTANCE_MIN),
      )
      manager.createNotificationChannel(
        NotificationChannel(CHANNEL_MISSION, "미션 알림", NotificationManager.IMPORTANCE_HIGH),
      )
    }

    /** 알림 채널·포그라운드 서비스가 없는 Android 7 이하에서는 알림 감시를 하지 않는다 (사용 시간 조회는 된다) */
    val supported get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O

    fun start(context: Context) {
      if (!supported) return
      context.startForegroundService(Intent(context, UsageMonitorService::class.java))
    }

    fun stop(context: Context) {
      context.stopService(Intent(context, UsageMonitorService::class.java))
    }
  }
}
