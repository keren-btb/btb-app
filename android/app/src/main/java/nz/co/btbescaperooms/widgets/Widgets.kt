package nz.co.btbescaperooms.widgets

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.LocalSize
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.SizeMode
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.lazy.LazyColumn
import androidx.glance.appwidget.lazy.items
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxHeight
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import java.time.Instant
import java.time.LocalDate

// ---------------------------------------------------------------- shared pieces

private fun style(size: TextUnit, color: Color, weight: FontWeight = FontWeight.Normal) =
    TextStyle(color = ColorProvider(color), fontSize = size, fontWeight = weight)

private fun num(n: Int) = if (n < 0) "–" else n.toString()

/** The saved data and the time of this drawing. Read again each time [Store.redraw] is called. */
@Composable
private fun savedNow(context: Context): Pair<Snapshot, Long> {
    val change by Store.changes.collectAsState()
    return remember(change) { Store.load(context) to System.currentTimeMillis() }
}

private fun updatedText(s: Snapshot, wide: Boolean): String = when {
    s.updatedAt == 0L -> s.error ?: "Loading…"
    wide -> "Updated ${s.asAt()}"
    else -> s.asAt()
}

/** Whether the OUT OF DATE (or Couldn't update) bar is needed. */
private fun needsBar(s: Snapshot, now: Long) = s.signedIn && s.updatedAt != 0L && (s.isOld(now) || s.error != null)

/** Under a header: says the widget is out of date, how old it is, and updates it when tapped. */
@Composable
private fun OldBar(context: Context, snap: Snapshot, now: Long) {
    if (!needsBar(snap, now)) return
    val old = snap.isOld(now)
    Column(
        GlanceModifier.fillMaxWidth().background(if (old) Btb.AMBER_BG else Btb.CYAN_BG)
            .padding(horizontal = 14.dp, vertical = 7.dp)
            .clickable(actionStartActivity(Btb.refreshIntent(context)))
    ) {
        Text(
            if (old) "OUT OF DATE" else "Couldn't update just now",
            style = style(18.sp, Btb.INK, FontWeight.Bold), maxLines = 1
        )
        Text(
            "This is from ${snap.asAt()}. Tap to update.",
            style = style(15.sp, Btb.INK, FontWeight.Medium), maxLines = 2
        )
    }
}

/** For the small widgets, which have no room for the bar: the header itself turns amber. */
@Composable
private fun SmallHeader(context: Context, title: String, open: Intent, snap: Snapshot, now: Long) {
    if (snap.signedIn && snap.updatedAt != 0L && snap.isOld(now)) {
        Column(
            GlanceModifier.fillMaxWidth().background(Btb.AMBER_BG).padding(horizontal = 14.dp, vertical = 2.dp)
                .clickable(actionStartActivity(Btb.refreshIntent(context)))
        ) {
            Text("OUT OF DATE", style = style(15.sp, Btb.INK, FontWeight.Bold), maxLines = 1)
            Text("${snap.asAt()}  ↻", style = style(13.sp, Btb.INK, FontWeight.Bold), maxLines = 1)
        }
    } else {
        Header(context, title, open, snap, showUpdated = false)
    }
}

@Composable
private fun Card(open: Intent, content: @Composable androidx.glance.layout.ColumnScope.() -> Unit) {
    Column(
        GlanceModifier.fillMaxSize().appWidgetBackground().cornerRadius(22.dp).background(Btb.WHITE)
    ) { content() }
}

@Composable
private fun Header(context: Context, title: String, open: Intent, snap: Snapshot?, showUpdated: Boolean = true) {
    Row(
        GlanceModifier.fillMaxWidth().background(Btb.TEAL).padding(horizontal = 14.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            title, GlanceModifier.defaultWeight().clickable(actionStartActivity(open)),
            style = style(18.sp, Btb.NAVY, FontWeight.Bold), maxLines = 1
        )
        if (showUpdated && snap != null && snap.signedIn) {
            Text(updatedText(snap, LocalSize.current.width >= 330.dp), style = style(15.sp, Btb.NAVY, FontWeight.Medium), maxLines = 1)
            Box(
                GlanceModifier.padding(start = 8.dp).clickable(actionStartActivity(Btb.refreshIntent(context))),
                contentAlignment = Alignment.Center
            ) {
                Text("↻", style = style(24.sp, Btb.NAVY, FontWeight.Bold))
            }
            // Add a job to Task Hub: opens straight on the typing box.
            Box(
                GlanceModifier.padding(start = 10.dp).clickable(actionStartActivity(Btb.addJobIntent())),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    GlanceModifier.size(34.dp).background(Btb.NAVY).cornerRadius(17.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text("+", style = style(24.sp, Btb.WHITE, FontWeight.Bold), maxLines = 1)
                }
            }
        }
    }
}

@Composable
private fun SignInPrompt(context: Context) {
    Box(
        GlanceModifier.fillMaxSize().padding(14.dp).clickable(actionStartActivity(Btb.settingsIntent(context))),
        contentAlignment = Alignment.Center
    ) {
        Text("Tap here to sign in to BtB", style = style(18.sp, Btb.INK, FontWeight.Bold))
    }
}

@Composable
private fun Chip(label: String, bg: Color, fg: Color) {
    Box(
        GlanceModifier.background(bg).cornerRadius(12.dp).padding(horizontal = 9.dp, vertical = 4.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(label, style = style(13.sp, fg, FontWeight.Bold), maxLines = 1)
    }
}

/** Paid / Deposit paid / Not paid, like the front desk. Nothing when there's no price. */
@Composable
private fun PayChip(pay: String) {
    when (pay) {
        Money.PAID -> Chip("Paid", Btb.GREEN_BG, Btb.GREEN_TX)
        Money.DEPOSIT_PAID -> Chip("Deposit paid", Btb.CYAN_BG, Btb.NAVY)
        Money.NOT_PAID -> Chip("Not paid", Btb.AMBER_BG, Btb.AMBER_TX)
        else -> {}
    }
}

// ---------------------------------------------------------------- 1. Today at BtB

private sealed class TodayRow {
    data class DayHead(val text: String) : TodayRow()
    data class Label(val text: String) : TodayRow()
    data class ShiftRow(val s: Shift) : TodayRow()
    data class BookingRow(val b: Booking) : TodayRow()
    data class PackageRow(val games: List<Booking>) : TodayRow()
    data class Note(val text: String) : TodayRow()
    object Line : TodayRow()
}

private fun tomorrowFirst(snap: Snapshot, now: Long): Boolean {
    val t = Instant.ofEpochMilli(now).atZone(Btb.NZ)
    return snap.day(t.toLocalDate())?.isOver(t.toLocalTime()) == true && snap.day(t.toLocalDate().plusDays(1)) != null
}

/**
 * The scrolling list. When tomorrow moves to the top (and back at midnight) the list sits in a different place in
 * the layout, so the phone starts it from the top again instead of keeping the old scroll position.
 */
@Composable
private fun DayList(snap: Snapshot, now: Long, home: Intent, modifier: GlanceModifier) {
    val rows = listRows(snap, now)
    if (tomorrowFirst(snap, now)) {
        Box(modifier) {
            LazyColumn(GlanceModifier.fillMaxSize()) { items(rows) { row -> TodayRowView(row, home) } }
        }
    } else {
        LazyColumn(modifier) { items(rows) { row -> TodayRowView(row, home) } }
    }
}

/**
 * The rows of the list, used by Today at BtB and the all-in-one widget: today's shifts and bookings, then
 * tomorrow's. Once today is over, tomorrow goes on top. Each day has its date, so an old list can't pass for a
 * newer one.
 */
private fun listRows(snap: Snapshot, now: Long): List<TodayRow> {
    if (snap.updatedAt == 0L) return listOf(TodayRow.Note(snap.error ?: "Loading…"))
    val t = Instant.ofEpochMilli(now).atZone(Btb.NZ)
    val today = snap.day(t.toLocalDate())
    val tomorrow = snap.day(t.toLocalDate().plusDays(1))
    if (today == null) return listOf(TodayRow.Note("Waiting for today's update…"))
    val first = dayRows("TODAY", today)
    if (tomorrow == null) return first
    val second = dayRows("TOMORROW", tomorrow)
    return if (tomorrowFirst(snap, now)) second + first else first + second
}

private fun dayRows(title: String, day: Day): List<TodayRow> {
    val rows = ArrayList<TodayRow>()
    rows.add(TodayRow.DayHead("$title, " + Btb.dayDate(day.localDate).uppercase()))
    rows.add(TodayRow.Label("SHIFTS"))
    if (day.shifts.isEmpty()) rows.add(TodayRow.Note("No shifts"))
    day.shifts.forEach { rows.add(TodayRow.ShiftRow(it)) }
    rows.add(TodayRow.Line)
    rows.add(TodayRow.Label("BOOKINGS  ·  ${day.bookings.size}"))
    if (day.bookings.isEmpty()) rows.add(TodayRow.Note("No games booked"))
    // A package (games booked together) is one entry: time, customer and badge once, then each game.
    val seen = HashSet<String>()
    day.bookings.forEach { b ->
        val games = if (b.group.isBlank()) emptyList() else day.bookings.filter { it.group == b.group }
        when {
            games.size < 2 -> rows.add(TodayRow.BookingRow(b))
            seen.add(b.group) -> rows.add(TodayRow.PackageRow(games))
            else -> {}
        }
    }
    return rows
}

@Composable
private fun TodayRowView(row: TodayRow, home: Intent) {
    when (row) {
        is TodayRow.DayHead -> Box(GlanceModifier.fillMaxWidth().padding(top = 8.dp)) {
            Box(GlanceModifier.fillMaxWidth().background(Btb.CYAN_BG).cornerRadius(10.dp).padding(horizontal = 10.dp, vertical = 5.dp)) {
                Text(row.text, style = style(16.sp, Btb.NAVY, FontWeight.Bold), maxLines = 1)
            }
        }
        is TodayRow.Label -> Text(
            row.text, GlanceModifier.padding(top = 8.dp, bottom = 2.dp),
            style = style(14.sp, Btb.SEC, FontWeight.Bold)
        )
        is TodayRow.Note -> Text(row.text, GlanceModifier.padding(vertical = 4.dp), style = style(17.sp, Btb.INK2))
        is TodayRow.Line -> Box(GlanceModifier.fillMaxWidth().padding(top = 6.dp)) {
            Box(GlanceModifier.fillMaxWidth().height(1.dp).background(Btb.LINE)) {}
        }
        is TodayRow.ShiftRow -> Row(GlanceModifier.fillMaxWidth().padding(vertical = 2.dp)) {
            Text(
                "${Btb.shiftTime(row.s.start)}–${Btb.shiftTime(row.s.end)}",
                GlanceModifier.width(118.dp), style = style(19.sp, Btb.INK, FontWeight.Bold), maxLines = 1
            )
            // Several people on the same shift can wrap onto a second line.
            Text(
                row.s.name + if (row.s.standby) " (standby)" else "",
                GlanceModifier.defaultWeight(),
                style = style(19.sp, Btb.INK2, FontWeight.Medium), maxLines = 2
            )
        }
        is TodayRow.PackageRow -> {
            val games = row.games
            val first = games.first()
            val sameTime = games.all { it.time == first.time }
            val players = games.sumOf { it.players }
            Column(GlanceModifier.fillMaxWidth().padding(vertical = 4.dp).clickable(actionStartActivity(home))) {
                Row(GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
                    Text(
                        Btb.bookingTime(first.time), GlanceModifier.width(90.dp),
                        style = style(18.sp, Btb.INK, FontWeight.Bold), maxLines = 1
                    )
                    Text(
                        first.who.ifBlank { "Package" }, GlanceModifier.defaultWeight(),
                        style = style(18.sp, Btb.INK, FontWeight.Bold), maxLines = 1
                    )
                    Spacer(GlanceModifier.width(6.dp))
                    // Badge, then "2 games · 11 players" under it, both on the right.
                    Column(horizontalAlignment = Alignment.End) {
                        when {
                            games.all { it.done } -> Chip("Done", Btb.CYAN_BG, Btb.NAVY)
                            else -> PayChip(first.pay)
                        }
                        Text(
                            listOfNotNull("${games.size} games", if (players > 0) "$players players" else null)
                                .joinToString(" · "),
                            GlanceModifier.padding(top = 2.dp),
                            style = style(15.sp, Btb.INK2), maxLines = 1
                        )
                    }
                }
                games.forEach { g ->
                    Row(GlanceModifier.fillMaxWidth().padding(start = 90.dp, top = 3.dp), verticalAlignment = Alignment.Top) {
                        Column(GlanceModifier.defaultWeight()) {
                            Text(
                                (if (sameTime) "" else Btb.bookingTime(g.time) + "  ") + g.game,
                                style = style(16.sp, Btb.INK, FontWeight.Bold), maxLines = 1
                            )
                            val bits = listOfNotNull(
                                if (g.players > 0) "${g.players} players" else null,
                                g.gms.takeIf { it.isNotBlank() }?.let { "GM $it" },
                            )
                            if (bits.isNotEmpty()) Text(bits.joinToString(" · "), style = style(15.sp, Btb.INK2), maxLines = 2)
                        }
                        if (g.done && !games.all { it.done }) {
                            Spacer(GlanceModifier.width(6.dp))
                            Chip("Done", Btb.CYAN_BG, Btb.NAVY)
                        }
                    }
                }
            }
        }
        is TodayRow.BookingRow -> {
            val b = row.b
            Row(
                GlanceModifier.fillMaxWidth().padding(vertical = 4.dp).clickable(actionStartActivity(home)),
                verticalAlignment = Alignment.Top
            ) {
                Text(
                    Btb.bookingTime(b.time), GlanceModifier.width(90.dp),
                    style = style(18.sp, Btb.INK, FontWeight.Bold), maxLines = 1
                )
                Column(GlanceModifier.defaultWeight()) {
                    Text(b.game, style = style(18.sp, Btb.INK, FontWeight.Bold), maxLines = 1)
                    val bits = listOfNotNull(
                        b.who.takeIf { it.isNotBlank() },
                        if (b.players > 0) "${b.players} players" else null,
                        b.gms.takeIf { it.isNotBlank() }?.let { "GM $it" },
                    )
                    if (bits.isNotEmpty()) Text(bits.joinToString(" · "), style = style(15.sp, Btb.INK2), maxLines = 2)
                }
                Spacer(GlanceModifier.width(6.dp))
                // Same badges as the front desk: Paid / Deposit paid / Not paid.
                if (b.done) Chip("Done", Btb.CYAN_BG, Btb.NAVY) else PayChip(b.pay)
            }
        }
    }
}

/** The Quick open buttons, shared by Quick open and the all-in-one widget. */
private val quickItems = listOf(
    Triple(R.drawable.ic_bookings, "Bookings", Btb.PAGE_HOME),
    Triple(R.drawable.ic_pos, "POS", Btb.PAGE_POS),
    Triple(R.drawable.ic_front_desk, "Front desk", Btb.PAGE_FRONT_DESK),
    Triple(R.drawable.ic_task_hub, "Task Hub", Btb.PAGE_TASK_HUB),
    Triple(R.drawable.ic_timesheets, "Timesheets", Btb.PAGE_STAFF_PORTAL),
)

@Composable
private fun androidx.glance.layout.RowScope.QuickButton(icon: Int, label: String, page: String, circle: androidx.compose.ui.unit.Dp) {
    Column(
        GlanceModifier.defaultWeight().clickable(actionStartActivity(Btb.pageIntent(page))),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            GlanceModifier.size(circle).background(Btb.TEAL).cornerRadius(circle / 2),
            contentAlignment = Alignment.Center
        ) {
            Image(ImageProvider(icon), contentDescription = label, modifier = GlanceModifier.size(circle * 0.58f))
        }
        Spacer(GlanceModifier.height(3.dp))
        Text(label, style = style(13.sp, Btb.INK, FontWeight.Bold), maxLines = 1)
    }
}

class TodayWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val (snap, now) = savedNow(context)
            TodayContent(context, snap, now)
        }
    }

    @Composable
    private fun TodayContent(context: Context, snap: Snapshot, now: Long) {
        val home = Btb.pageIntent(Btb.PAGE_HOME)
        Card(home) {
            Header(context, "TODAY AT BtB", home, snap)
            if (!snap.signedIn) { SignInPrompt(context); return@Card }
            OldBar(context, snap, now)
            DayList(snap, now, home, GlanceModifier.fillMaxSize().padding(horizontal = 14.dp))
        }
    }
}

// ---------------------------------------------------------------- 2. Needs you

class NeedsYouWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val (snap, now) = savedNow(context)
            NeedsContent(context, snap, now)
        }
    }

    @Composable
    private fun NeedsContent(context: Context, snap: Snapshot, now: Long) {
        val home = Btb.pageIntent(Btb.PAGE_HOME)
        Card(home) {
            SmallHeader(context, "NEEDS YOU", home, snap, now)
            if (!snap.signedIn) { SignInPrompt(context); return@Card }
            // Room for each tile, so the number and both label lines fit (2x2 widgets are small on many phones).
            val tileHeight = (LocalSize.current.height - 42.dp - 18.dp) / 2
            val big = tileHeight >= 92.dp
            Column(GlanceModifier.fillMaxSize().padding(6.dp)) {
                Row(GlanceModifier.fillMaxWidth().defaultWeight()) {
                    Tile(num(snap.depositsDue), "Deposits", "due", Btb.AMBER_BG, Btb.AMBER_TX, Btb.PAGE_FRONT_DESK, big)
                    Spacer(GlanceModifier.width(5.dp))
                    Tile(num(snap.requests), "Booking", "requests", Btb.RED_BG, Btb.RED_TX, Btb.PAGE_HOME, big)
                }
                Spacer(GlanceModifier.height(5.dp))
                Row(GlanceModifier.fillMaxWidth().defaultWeight()) {
                    Tile(num(snap.messages), "Customer", "messages", Btb.CYAN_BG, Btb.NAVY, Btb.PAGE_MESSAGES, big)
                    Spacer(GlanceModifier.width(5.dp))
                    Tile(num(snap.jobs), if (snap.isOwner) "Owner" else "Staff", "jobs", Btb.PURPLE_BG, Btb.PURPLE_TX, Btb.PAGE_TASK_HUB, big)
                }
            }
        }
    }

    @Composable
    private fun androidx.glance.layout.RowScope.Tile(
        n: String, a: String, b: String, bg: Color, fg: Color, page: String, big: Boolean
    ) {
        Column(
            GlanceModifier.defaultWeight().fillMaxHeight().background(bg).cornerRadius(14.dp)
                .padding(horizontal = 8.dp, vertical = if (big) 6.dp else 3.dp)
                .clickable(actionStartActivity(Btb.pageIntent(page))),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(n, style = style(if (big) 34.sp else 24.sp, fg, FontWeight.Bold), maxLines = 1)
            Text(a, style = style(if (big) 15.sp else 13.sp, fg, FontWeight.Bold), maxLines = 1)
            Text(b, style = style(if (big) 15.sp else 13.sp, fg, FontWeight.Medium), maxLines = 1)
        }
    }
}

// ---------------------------------------------------------------- 3. Next game

private fun dayOf(ms: Long): LocalDate = Instant.ofEpochMilli(ms).atZone(Btb.NZ).toLocalDate()

private fun noNextText(snap: Snapshot, now: Long): String = when {
    snap.updatedAt == 0L -> "Loading…"
    snap.day(dayOf(now)) == null -> "Waiting for today's update…"
    snap.isOld(now) -> "No more games in this list"
    else -> "No more games today"
}

class NextGameWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val (snap, now) = savedNow(context)
            NextContent(context, snap, now)
        }
    }

    @Composable
    private fun NextContent(context: Context, snap: Snapshot, now: Long) {
        val home = Btb.pageIntent(Btb.PAGE_HOME)
        Card(home) {
            SmallHeader(context, "NEXT GAME", home, snap, now)
            if (!snap.signedIn) { SignInPrompt(context); return@Card }
            val up = snap.upNext(now)
            val next = up?.second
            Column(
                GlanceModifier.fillMaxSize().padding(horizontal = 14.dp, vertical = 5.dp)
                    .clickable(actionStartActivity(home))
            ) {
                // When it was checked, never a countdown: the phone can stop redrawing a widget, and "in 7 min"
                // would then stay there. At the top, so a small widget never cuts it off.
                val small = LocalSize.current.width < 210.dp
                if (snap.updatedAt != 0L) {
                    val other = up != null && up.first != dayOf(now)
                    Text(
                        if (other) "First on ${Btb.dayDate(up!!.first)}" else "as at ${snap.asAt()}",
                        style = style(if (small) 14.sp else 16.sp, Btb.INK2, FontWeight.Medium), maxLines = 1
                    )
                }
                if (next == null) {
                    Text(noNextText(snap, now), style = style(19.sp, Btb.INK, FontWeight.Bold))
                    return@Column
                }
                Text(Btb.bookingTime(next.time), style = style(if (small) 27.sp else 36.sp, Btb.INK, FontWeight.Bold), maxLines = 1)
                Text(next.game, style = style(19.sp, Btb.INK, FontWeight.Bold), maxLines = 1)
                val line = listOfNotNull(
                    next.who.takeIf { it.isNotBlank() },
                    if (next.players > 0) "${next.players} players" else null
                ).joinToString(" · ")
                if (line.isNotBlank()) Text(line, style = style(16.sp, Btb.INK2, FontWeight.Medium), maxLines = 1)
                if (next.gms.isNotBlank()) Text("GM ${next.gms}", style = style(16.sp, Btb.INK2, FontWeight.Medium), maxLines = 1)
            }
        }
    }
}

// ---------------------------------------------------------------- 4. Quick open (no sign-in needed)

class QuickOpenWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent { QuickContent() }
    }

    @Composable
    private fun QuickContent() {
        Row(
            GlanceModifier.fillMaxSize().appWidgetBackground().cornerRadius(22.dp).background(Btb.WHITE)
                .padding(horizontal = 4.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            quickItems.forEach { (icon, label, page) -> QuickButton(icon, label, page, 46.dp) }
        }
    }
}

// ---------------------------------------------------------------- 5. BtB all in one

/** Everything in one widget: next game, what needs you, today's shifts and bookings, and Quick open. */
class AllInOneWidget : GlanceAppWidget() {
    override val sizeMode = SizeMode.Exact

    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val (snap, now) = savedNow(context)
            AllContent(context, snap, now)
        }
    }

    @Composable
    private fun AllContent(context: Context, snap: Snapshot, now: Long) {
        val home = Btb.pageIntent(Btb.PAGE_HOME)
        Card(home) {
            Header(context, "BtB TODAY", home, snap)
            if (!snap.signedIn) { SignInPrompt(context); return@Card }
            OldBar(context, snap, now)
            Column(GlanceModifier.fillMaxWidth().defaultWeight().padding(horizontal = 10.dp, vertical = 8.dp)) {
                NextBar(snap, home, now)
                Spacer(GlanceModifier.height(8.dp))
                Row(GlanceModifier.fillMaxWidth().height(72.dp)) {
                    MiniTile(num(snap.depositsDue), "Deposits", Btb.AMBER_BG, Btb.AMBER_TX, Btb.PAGE_FRONT_DESK)
                    Spacer(GlanceModifier.width(6.dp))
                    MiniTile(num(snap.requests), "Requests", Btb.RED_BG, Btb.RED_TX, Btb.PAGE_HOME)
                    Spacer(GlanceModifier.width(6.dp))
                    MiniTile(num(snap.messages), "Messages", Btb.CYAN_BG, Btb.NAVY, Btb.PAGE_MESSAGES)
                    Spacer(GlanceModifier.width(6.dp))
                    MiniTile(num(snap.jobs), "Jobs", Btb.PURPLE_BG, Btb.PURPLE_TX, Btb.PAGE_TASK_HUB)
                }
                DayList(snap, now, home, GlanceModifier.fillMaxWidth().defaultWeight().padding(horizontal = 4.dp))
                Box(GlanceModifier.fillMaxWidth().height(1.dp).background(Btb.LINE)) {}
                Row(GlanceModifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                    quickItems.forEach { (icon, label, page) -> QuickButton(icon, label, page, 40.dp) }
                }
            }
        }
    }

    @Composable
    private fun NextBar(snap: Snapshot, home: Intent, now: Long) {
        val up = if (snap.updatedAt != 0L) snap.upNext(now) else null
        val next = up?.second
        Row(
            GlanceModifier.fillMaxWidth().background(Btb.NAVY).cornerRadius(14.dp)
                .padding(horizontal = 12.dp, vertical = 8.dp).clickable(actionStartActivity(home)),
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (next == null) {
                Column(GlanceModifier.defaultWeight()) {
                    Text(noNextText(snap, now), style = style(18.sp, Btb.WHITE, FontWeight.Bold), maxLines = 1)
                    if (snap.updatedAt != 0L) {
                        Text("as at ${snap.asAt()}", style = style(14.sp, Btb.CYAN_BG, FontWeight.Bold), maxLines = 1)
                    }
                }
            } else {
                // The start time and when it was checked, never a countdown: the phone can stop redrawing a
                // widget for hours, and "in 7 min" would then stay there.
                Column(GlanceModifier.defaultWeight()) {
                    // Tomorrow's first game goes by its date, which stays true after midnight.
                    val label = if (up!!.first == dayOf(now)) "NEXT GAME, as at ${snap.asAt()}"
                        else "FIRST GAME, " + Btb.dayDate(up.first).uppercase()
                    Text(label, style = style(14.sp, Btb.CYAN_BG, FontWeight.Bold), maxLines = 1)
                    Text(
                        "${Btb.bookingTime(next.time)}  ${next.game}",
                        style = style(19.sp, Btb.WHITE, FontWeight.Bold), maxLines = 1
                    )
                }
            }
        }
    }

    @Composable
    private fun androidx.glance.layout.RowScope.MiniTile(n: String, label: String, bg: Color, fg: Color, page: String) {
        Column(
            GlanceModifier.defaultWeight().fillMaxHeight().background(bg).cornerRadius(12.dp)
                .padding(horizontal = 4.dp, vertical = 4.dp)
                .clickable(actionStartActivity(Btb.pageIntent(page))),
            verticalAlignment = Alignment.CenterVertically,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(n, style = style(26.sp, fg, FontWeight.Bold), maxLines = 1)
            Text(label, style = style(13.sp, fg, FontWeight.Bold), maxLines = 1)
        }
    }
}

// ---------------------------------------------------------------- receivers

abstract class BtbReceiver : GlanceAppWidgetReceiver() {
    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        Sync.schedule(context)
        Sync.refreshNow(context)
    }

    /**
     * Android itself asks for this every 30 minutes (updatePeriodMillis), separately from the 15-minute updates.
     * So if those stop, the widget is still redrawn and can say OUT OF DATE, and another update is asked for.
     */
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        Store.redraw()
        super.onUpdate(context, appWidgetManager, appWidgetIds)
        if (!Api.isSignedIn(context)) return
        Sync.schedule(context)
        if (System.currentTimeMillis() - Store.load(context).updatedAt > 20 * 60 * 1000L) Sync.catchUp(context)
    }
}

class TodayWidgetReceiver : BtbReceiver() { override val glanceAppWidget: GlanceAppWidget = TodayWidget() }
class NeedsYouWidgetReceiver : BtbReceiver() { override val glanceAppWidget: GlanceAppWidget = NeedsYouWidget() }
class NextGameWidgetReceiver : BtbReceiver() { override val glanceAppWidget: GlanceAppWidget = NextGameWidget() }
class AllInOneWidgetReceiver : BtbReceiver() { override val glanceAppWidget: GlanceAppWidget = AllInOneWidget() }
class QuickOpenWidgetReceiver : GlanceAppWidgetReceiver() { override val glanceAppWidget: GlanceAppWidget = QuickOpenWidget() }
