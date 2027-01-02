package nz.co.btbescaperooms.widgets

import android.app.Activity
import android.graphics.Typeface
import android.content.Intent
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** The app icon: opens the BtB app straight away, or the sign-in screen the first time. */
class LauncherActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Api.isSignedIn(this)) {
            Sync.schedule(this)
            startActivity(Btb.pageIntent(Btb.PAGE_HOME))
        } else {
            startActivity(Btb.settingsIntent(this))
        }
        finish()
    }
}

/** Sign in, sign out, and "update the widgets now". Built in code, so there are no layout files. */
class SettingsActivity : Activity() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private lateinit var root: LinearLayout
    private val navy = 0xFF1A1035.toInt()
    private val teal = 0xFF07B4C5.toInt()
    private val ink = 0xFF111827.toInt()
    private val sec = 0xFF4B5563.toInt()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(24), dp(32), dp(24), dp(24))
        }
        setContentView(ScrollView(this).apply { addView(root) })
        render()
    }

    /** Fresh each time it's shown, so the phone check is right after changing the battery setting. */
    override fun onStart() {
        super.onStart()
        if (Api.isSignedIn(this)) render()
    }

    override fun onDestroy() {
        scope.cancel()
        super.onDestroy()
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun text(s: String, size: Float, color: Int, bold: Boolean = false) = TextView(this).apply {
        text = s
        textSize = size
        setTextColor(color)
        if (bold) typeface = Typeface.DEFAULT_BOLD
        setPadding(0, dp(6), 0, dp(6))
    }

    private fun button(label: String, primary: Boolean, onClick: () -> Unit) = Button(this).apply {
        text = label
        isAllCaps = false
        textSize = 17f
        setTextColor(if (primary) navy else ink)
        background = GradientDrawable().apply {
            cornerRadius = dp(12).toFloat()
            setColor(if (primary) teal else 0xFFE5E7EB.toInt())
        }
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, dp(54)).apply { topMargin = dp(12) }
        setOnClickListener { onClick() }
    }

    private fun field(hint: String, password: Boolean) = EditText(this).apply {
        this.hint = hint
        textSize = 17f
        setTextColor(ink)
        setHintTextColor(sec)
        inputType = if (password) InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
        else InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PERSON_NAME
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(8) }
    }

    private fun render() {
        root.removeAllViews()
        root.addView(text("BtB widgets", 26f, ink, true))
        if (Api.isSignedIn(this)) renderSignedIn() else renderSignIn()
    }

    private fun renderSignIn() {
        root.addView(text("Sign in the same way as the BtB app: your first name (or login email) and your password. The widgets then show what your login can see.", 16f, ink))
        val email = field("First name", false)
        val pass = field("Password", true)
        // only shown when the login needs its 6-number sign-in code
        val code = field("6 numbers", false).apply {
            inputType = InputType.TYPE_CLASS_NUMBER
            visibility = View.GONE
        }
        val msg = text("", 15f, 0xFF991B1B.toInt(), true).apply { visibility = View.GONE }
        root.addView(email)
        root.addView(pass)
        root.addView(code)
        root.addView(msg)
        lateinit var go: Button
        go = button("Sign in", true) {
            val e = email.text.toString()
            val p = pass.text.toString()
            if (e.isBlank() || p.isBlank()) {
                msg.text = "Please enter your first name and password."
                msg.visibility = View.VISIBLE
                return@button
            }
            go.isEnabled = false
            go.text = "Signing in…"
            scope.launch {
                val six = code.text.toString().filter { it.isDigit() }
                var askForCode = false
                val error = withContext(Dispatchers.IO) {
                    try {
                        Api.signIn(this@SettingsActivity, e, p, six)
                        null
                    } catch (ex: CodeNeeded) {
                        askForCode = true
                        ex.message
                    } catch (ex: Exception) {
                        ex.message ?: "Couldn't sign in."
                    }
                }
                if (error == null) {
                    pass.setText("")
                    Sync.schedule(this@SettingsActivity)
                    Sync.refreshNow(this@SettingsActivity)
                    render()
                } else {
                    msg.text = if (error.startsWith("Error") || error.contains("Unable to resolve"))
                        "Couldn't reach BtB. Check the internet and try again." else error
                    msg.visibility = View.VISIBLE
                    if (askForCode) code.visibility = View.VISIBLE
                    if (code.visibility == View.VISIBLE) {
                        code.setText("")
                        code.requestFocus()
                    }
                    go.isEnabled = true
                    go.text = "Sign in"
                }
            }
        }
        root.addView(go)
    }

    /** When the widgets last updated, and whether the phone is holding BtB back to save battery. */
    private fun renderPhoneCheck() {
        val snap = Store.load(this)
        root.addView(text("Phone check", 19f, ink, true).apply { setPadding(0, dp(22), 0, dp(4)) })
        root.addView(text("Last updated: " + (if (snap.updatedAt == 0L) "not yet" else snap.asAt()), 16f, ink))
        Store.lastTry(this)?.let { root.addView(text("Last try: $it", 16f, ink)) }
        val limit = PhoneLimits.read(this)
        root.addView(text("Battery setting: ${limit.setting}", 16f, ink))
        limit.level?.let { root.addView(text("Phone's background level: $it", 16f, ink)) }
        if (!limit.unrestricted) {
            root.addView(text(
                "If the widgets fall behind, tap Battery setting, then Battery, and choose Unrestricted.", 16f, ink
            ))
        }
        root.addView(button("Battery setting", false) {
            startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName")))
        })
    }

    private fun renderSignedIn() {
        val name = Api.signedInName(this)?.takeIf { it.isNotBlank() } ?: "your BtB login"
        root.addView(text("Signed in as $name.", 17f, ink, true))
        root.addView(text(
            "To add a widget: touch and hold an empty spot on your home screen, tap Widgets, then find BtB.",
            16f, ink
        ))
        root.addView(text("Widgets update about every 15 minutes, or tap ↻ on a widget.", 15f, sec))
        root.addView(button("Open the BtB app", true) { startActivity(Btb.pageIntent(Btb.PAGE_HOME)) })
        root.addView(button("Update widgets now", false) { startActivity(Btb.refreshIntent(this)) })
        renderPhoneCheck()
        root.addView(button("Sign out", false) {
            scope.launch {
                withContext(Dispatchers.IO) { Api.signOut(this@SettingsActivity) }
                Sync.stop(this@SettingsActivity)
                Sync.refreshNow(this@SettingsActivity) // redraws the widgets as "sign in"
                render()
            }
        })
        root.gravity = Gravity.TOP
    }
}
