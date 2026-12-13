package com.cns.tooole;

import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;

/* Pont JS : l'appli web récupère un appel accepté depuis l'écran verrouillé, et arrête la notification. */
public class RingBridge {
    private final Context ctx;

    public RingBridge(Context c) { ctx = c; }

    @JavascriptInterface
    public String take() {
        try {
            SharedPreferences p = ctx.getSharedPreferences(CallNotifier.PREFS, Context.MODE_PRIVATE);
            String s = p.getString("accepted", "");
            if (s == null) s = "";
            if (!s.isEmpty()) p.edit().remove("accepted").apply();
            return s;
        } catch (Throwable t) { return ""; }
    }

    @JavascriptInterface
    public void cancel() { CallNotifier.cancel(ctx); }
}
