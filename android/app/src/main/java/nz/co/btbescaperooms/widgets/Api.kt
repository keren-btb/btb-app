package nz.co.btbescaperooms.widgets

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

class ApiException(val status: Int, message: String) : IOException(message) {
    /** The database wants this login's 6-number sign-in code first (owners and admins, once it's switched on). */
    val wantsCode: Boolean get() = status == 403 && (message ?: "").contains("btb_sign_in_code")
}

/** Shown when a sign-in needs the 6 numbers as well. */
class CodeNeeded : IOException("Now type the 6 numbers from your codes app too.")

/**
 * Sign-in and data reads, the same way the BtB web pages do them:
 * email + password -> a session (access token + refresh token), kept only on this phone.
 * The password itself is never stored.
 */
object Api {
    private const val PREFS = "btb_session"
    private val lock = Any()

    private fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun isSignedIn(context: Context): Boolean = prefs(context).getString("refresh_token", null) != null

    fun signedInName(context: Context): String? = prefs(context).getString("staff_name", null)

    fun signOut(context: Context) {
        val token = prefs(context).getString("access_token", null)
        if (token != null) {
            try {
                request("POST", "${Btb.SUPABASE_URL}/auth/v1/logout", "{}", token)
            } catch (_: Exception) {
                // signed out on this phone anyway
            }
        }
        prefs(context).edit().clear().apply()
        Store.clear(context)
    }

    /** Same as the BtB web app: a first name on its own becomes name@btbescaperooms.co.nz. */
    fun loginEmail(typed: String): String {
        val login = typed.trim().lowercase()
        return if (login.isNotEmpty() && !login.contains("@")) "$login@btbescaperooms.co.nz" else login
    }

    /**
     * Signs in and saves the session. Throws with a plain message if it fails, or [CodeNeeded] when this login
     * needs its 6-number sign-in code and [code] is empty.
     */
    fun signIn(context: Context, email: String, password: String, code: String = "") {
        val body = JSONObject().put("email", loginEmail(email)).put("password", password).toString()
        val res = try {
            request("POST", "${Btb.SUPABASE_URL}/auth/v1/token?grant_type=password", body, null)
        } catch (e: ApiException) {
            if (e.status == 400 || e.status == 401) throw IOException("That name or password didn't work.")
            throw e
        }
        val json = JSONObject(res.body)
        saveSession(context, json)
        val uid = json.getJSONObject("user").getString("id")
        fun myStaffRow() = getJson(
            context,
            "staff?user_role_id=eq.$uid&select=id,name,is_owner,active"
        ) as JSONArray
        val staff = try {
            myStaffRow()
        } catch (e: ApiException) {
            if (!e.wantsCode) throw e
            if (code.isBlank()) {
                signOut(context)
                throw CodeNeeded()
            }
            val answer = rpc(
                context, "two_step_enter",
                JSONObject().put("p_code", code).put("p_remember", true).put("p_label", "BtB widgets").toString()
            ) as? JSONObject
            if (answer?.optBoolean("ok") != true) {
                signOut(context)
                throw IOException(answer?.optString("msg")?.takeIf { it.isNotBlank() } ?: "That code didn't work.")
            }
            myStaffRow()
        }
        if (staff.length() == 0) {
            signOut(context)
            throw IOException("This login isn't linked to a BtB staff member.")
        }
        val me = staff.getJSONObject(0)
        prefs(context).edit()
            .putString("staff_id", me.getString("id"))
            .putString("staff_name", me.optString("name", ""))
            .putBoolean("is_owner", me.optBoolean("is_owner", false))
            .apply()
    }

    fun staffId(context: Context): String? = prefs(context).getString("staff_id", null)
    fun isOwner(context: Context): Boolean = prefs(context).getBoolean("is_owner", false)

    private fun saveSession(context: Context, json: JSONObject) {
        val expiresIn = json.optLong("expires_in", 3600)
        prefs(context).edit()
            .putString("access_token", json.getString("access_token"))
            .putString("refresh_token", json.getString("refresh_token"))
            .putLong("expires_at", System.currentTimeMillis() + (expiresIn - 120) * 1000)
            .apply()
    }

    /** A valid access token, refreshing it first if it has run out. */
    private fun accessToken(context: Context): String = synchronized(lock) {
        val p = prefs(context)
        val refresh = p.getString("refresh_token", null) ?: throw ApiException(401, "Not signed in")
        val access = p.getString("access_token", null)
        if (access != null && System.currentTimeMillis() < p.getLong("expires_at", 0)) return access
        val res = try {
            request(
                "POST", "${Btb.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token",
                JSONObject().put("refresh_token", refresh).toString(), null
            )
        } catch (e: ApiException) {
            if (e.status == 400 || e.status == 401) {
                // The login was signed out elsewhere or its password changed: sign in again.
                p.edit().remove("access_token").remove("refresh_token").apply()
                throw ApiException(401, "Please sign in again")
            }
            throw e
        }
        val json = JSONObject(res.body)
        saveSession(context, json)
        json.getString("access_token")
    }

    /** GET from the BtB database (rest/v1/...), as the signed-in person. */
    fun getJson(context: Context, path: String): Any {
        val res = request("GET", "${Btb.SUPABASE_URL}/rest/v1/$path", null, accessToken(context))
        val t = res.body.trim()
        return if (t.startsWith("[")) JSONArray(t) else JSONObject(t)
    }

    /** POST to a database function (rest/v1/rpc/...), as the signed-in person. */
    fun rpc(context: Context, name: String, body: String = "{}"): Any {
        val res = request("POST", "${Btb.SUPABASE_URL}/rest/v1/rpc/$name", body, accessToken(context))
        val t = res.body.trim()
        return if (t.startsWith("[")) JSONArray(t) else if (t.startsWith("{")) JSONObject(t) else JSONArray()
    }

    /** How many rows match (uses the Content-Range header, so no rows are downloaded). */
    fun count(context: Context, path: String): Int {
        val sep = if (path.contains("?")) "&" else "?"
        val res = request(
            "GET", "${Btb.SUPABASE_URL}/rest/v1/$path${sep}limit=1", null, accessToken(context),
            mapOf("Prefer" to "count=exact")
        )
        val range = res.headers["content-range"] ?: return -1
        return range.substringAfter("/").toIntOrNull() ?: -1
    }

    fun enc(s: String): String = URLEncoder.encode(s, "UTF-8")

    class Response(val status: Int, val body: String, val headers: Map<String, String>)

    private fun request(
        method: String,
        url: String,
        body: String?,
        token: String?,
        extra: Map<String, String> = emptyMap()
    ): Response {
        val conn = URL(url).openConnection() as HttpURLConnection
        try {
            conn.requestMethod = method
            conn.connectTimeout = 15000
            conn.readTimeout = 20000
            conn.setRequestProperty("apikey", Btb.ANON_KEY)
            conn.setRequestProperty("Authorization", "Bearer ${token ?: Btb.ANON_KEY}")
            conn.setRequestProperty("Accept", "application/json")
            extra.forEach { (k, v) -> conn.setRequestProperty(k, v) }
            if (body != null) {
                conn.doOutput = true
                conn.setRequestProperty("Content-Type", "application/json")
                conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            }
            val status = conn.responseCode
            val stream = if (status in 200..299) conn.inputStream else conn.errorStream
            val text = stream?.bufferedReader()?.use { it.readText() } ?: ""
            if (status !in 200..299) throw ApiException(status, "Error $status: ${text.take(300)}")
            val headers = conn.headerFields
                .filterKeys { it != null }
                .mapKeys { it.key.lowercase() }
                .mapValues { it.value.joinToString(",") }
            return Response(status, text, headers)
        } finally {
            conn.disconnect()
        }
    }
}
