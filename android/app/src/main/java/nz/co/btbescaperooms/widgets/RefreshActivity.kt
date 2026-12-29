package nz.co.btbescaperooms.widgets

import android.app.Activity
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.async
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull

/**
 * The arrow (or the OUT OF DATE bar) on a widget. Shows "Updating…" while it fetches, then closes by itself.
 * If it can't, it says so and offers another try, so a tap never does nothing.
 */
class RefreshActivity : Activity() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private lateinit var box: LinearLayout

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (!Api.isSignedIn(this)) {
            startActivity(Btb.settingsIntent(this))
            finish()
            return
        }
        box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(24), dp(20), dp(24), dp(20))
            setBackgroundColor(0xFFFFFFFF.toInt())
        }
        setContentView(box)
        window.setLayout(minOf(resources.displayMetrics.widthPixels - dp(48), dp(360)), LinearLayout.LayoutParams.WRAP_CONTENT)
        update()
    }

    override fun onDestroy() {
        scope.cancel()
        super.onDestroy()
    }

    private fun update() {
        box.removeAllViews()
        box.addView(line("Updating BtB…", 20f, true))
        scope.launch {
            // The fetch carries on in the app's own scope if this box is closed first.
            val job = Sync.scope.async { Sync.run(this@RefreshActivity, "tapped", attempts = 3) }
            when (withTimeoutOrNull(45_000) { job.await() }) {
                Sync.Outcome.UPDATED -> finish()
                Sync.Outcome.SIGNED_OUT -> {
                    startActivity(Btb.settingsIntent(this@RefreshActivity))
                    finish()
                }
                else -> failed()
            }
        }
    }

    private fun failed() {
        val snap = Store.load(this)
        box.removeAllViews()
        box.addView(line("Couldn't update", 20f, true))
        box.addView(line(
            (if (snap.updatedAt == 0L) "" else "The widget still shows ${snap.asAt()}. ") +
                "Check the phone's internet, then try again.", 17f, false
        ))
        box.addView(button("Try again", true) { update() })
        box.addView(button("Close", false) { finish() })
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    private fun line(s: String, size: Float, bold: Boolean) = TextView(this).apply {
        text = s
        textSize = size
        setTextColor(0xFF111827.toInt())
        if (bold) typeface = Typeface.DEFAULT_BOLD
        setPadding(0, dp(4), 0, dp(4))
    }

    private fun button(label: String, primary: Boolean, onClick: () -> Unit) = Button(this).apply {
        text = label
        isAllCaps = false
        textSize = 17f
        setTextColor(if (primary) 0xFF1A1035.toInt() else 0xFF111827.toInt())
        background = GradientDrawable().apply {
            cornerRadius = dp(12).toFloat()
            setColor(if (primary) 0xFF07B4C5.toInt() else 0xFFE5E7EB.toInt())
        }
        layoutParams = LinearLayout.LayoutParams(MATCH_PARENT, dp(52)).apply { topMargin = dp(12) }
        setOnClickListener { onClick() }
    }
}
