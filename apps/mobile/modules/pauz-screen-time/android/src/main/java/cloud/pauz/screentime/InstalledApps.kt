package cloud.pauz.screentime

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import java.io.File
import java.io.FileOutputStream

/** 홈 화면에 뜨는 앱 목록. 아이콘은 캐시 폴더에 PNG로 저장하고 file:// 주소를 준다 */
object InstalledApps {
  private const val ICON_SIZE = 96

  fun list(context: Context): List<Map<String, String>> {
    val pm = context.packageManager
    val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
    val dir = File(context.cacheDir, "app-icons").apply { mkdirs() }
    return pm.queryIntentActivities(launcher, 0)
      .map { it.activityInfo.applicationInfo }
      .distinctBy { it.packageName }
      .filter { it.packageName != context.packageName }
      .map { info ->
        val file = File(dir, "${info.packageName}.png")
        if (!file.exists()) runCatching { save(pm.getApplicationIcon(info), file) }
        mapOf(
          "id" to info.packageName,
          "name" to pm.getApplicationLabel(info).toString(),
          "icon" to if (file.exists()) "file://${file.absolutePath}" else "",
        )
      }
      .sortedBy { it["name"] }
  }

  fun name(context: Context, packageName: String): String? = runCatching {
    val pm = context.packageManager
    pm.getApplicationLabel(pm.getApplicationInfo(packageName, 0)).toString()
  }.getOrNull()

  private fun save(drawable: Drawable, file: File) {
    val bitmap = Bitmap.createBitmap(ICON_SIZE, ICON_SIZE, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    drawable.setBounds(0, 0, ICON_SIZE, ICON_SIZE)
    drawable.draw(canvas)
    FileOutputStream(file).use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
  }
}
