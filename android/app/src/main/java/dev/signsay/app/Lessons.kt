package dev.signsay.app

import android.content.Context
import org.json.JSONArray
import java.net.URI

data class Lesson(val id: String, val label: String, val title: String, val description: String,
                  val category: String, val recognition: Boolean, val video: String, val image: String)

fun readLessons(context: Context): List<Lesson> {
    val data = JSONArray(context.assets.open("lessons.json").bufferedReader().use { it.readText() })
    return List(data.length()) { index -> data.getJSONObject(index).let {
        Lesson(it.getString("id"), it.getString("label"), it.getString("title"), it.getString("description"),
            it.getString("category"), it.getBoolean("recognition"), it.getString("video"), it.getString("image"))
    } }
}

fun filterLessons(lessons: List<Lesson>, query: String, category: String?, saved: Set<String>? = null): List<Lesson> =
    lessons.filter { (category == null || it.category == category) && (saved == null || it.id in saved) &&
        (it.title.contains(query.trim(), true) || it.label.contains(query.trim(), true)) }

/** The release app never downgrades TLS or sends a token to a redirected host. */
fun validEndpoint(value: String, debug: Boolean): Boolean = runCatching {
    val uri = URI(value.trim())
    uri.host != null && uri.userInfo == null && uri.fragment == null && uri.query == null &&
        (uri.scheme == "https" || (debug && uri.scheme == "http" && uri.host in setOf("localhost", "127.0.0.1", "10.0.2.2")))
}.getOrDefault(false)

class LessonStore(context: Context) {
    private val prefs = context.getSharedPreferences("learning", Context.MODE_PRIVATE)
    fun saved(): Set<String> = prefs.getStringSet("saved", emptySet())!!.toSet()
    fun practiced(): Set<String> = prefs.getStringSet("practiced", emptySet())!!.toSet()
    fun putSet(key: String, values: Set<String>) { prefs.edit().putStringSet(key, values).apply() }
    fun endpoint(): String = prefs.getString("endpoint", "")!!
    fun configure(endpoint: String) { prefs.edit().putString("endpoint", endpoint.trim().trimEnd('/')).apply() }
    fun clearProgress() { prefs.edit().remove("saved").remove("practiced").apply() }
}
