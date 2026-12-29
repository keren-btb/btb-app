package nz.co.btb.widgethost;

import android.app.Activity;
import android.appwidget.*;
import android.content.*;
import android.os.Bundle;
import android.util.Log;
import android.util.SizeF;
import android.widget.FrameLayout;
import java.util.*;

/** A stand-in for the phone's home screen: shows the widgets named in "w" as Class:x,y,w,h in dp, separated by ";". */
public class HostActivity extends Activity {
    AppWidgetHost host;
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        float d = getResources().getDisplayMetrics().density;
        FrameLayout f = new FrameLayout(this);
        f.setBackgroundColor(0xFF6B7F94);
        setContentView(f);
        host = new AppWidgetHost(this, 7);
        host.deleteHost();
        host = new AppWidgetHost(this, 7);
        AppWidgetManager m = AppWidgetManager.getInstance(this);
        String pkg = "nz.co.btbescaperooms.widgets";
        for (String spec : getIntent().getStringExtra("w").split(";")) {
            String[] a = spec.split(":"); String[] r = a[1].split(",");
            int x = Integer.parseInt(r[0]), y = Integer.parseInt(r[1]), w = Integer.parseInt(r[2]), h = Integer.parseInt(r[3]);
            int id = host.allocateAppWidgetId();
            Bundle o = new Bundle();
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, w); o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, w);
            o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, h); o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, h);
            o.putParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES, new ArrayList<>(List.of(new SizeF(w, h))));
            ComponentName c = new ComponentName(pkg, pkg + "." + a[0]);
            boolean ok = m.bindAppWidgetIdIfAllowed(id, c, o);
            Log.i("BTBHOST", "bound " + a[0] + " id=" + id + " ok=" + ok);
            if (!ok) continue;
            AppWidgetHostView v = host.createView(getApplicationContext(), id, m.getAppWidgetInfo(id));
            v.setPadding(0, 0, 0, 0);
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams((int) (w * d), (int) (h * d));
            lp.leftMargin = (int) (x * d); lp.topMargin = (int) (y * d);
            f.addView(v, lp);
        }
    }
    @Override protected void onStart() { super.onStart(); host.startListening(); }
    @Override protected void onStop() { super.onStop(); host.stopListening(); }
}
