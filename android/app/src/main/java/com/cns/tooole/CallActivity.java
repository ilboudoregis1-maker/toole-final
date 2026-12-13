package com.cns.tooole;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONObject;

/* Écran d'appel entrant, affiché par-dessus l'écran verrouillé. */
public class CallActivity extends Activity {
    private final Handler h = new Handler(Looper.getMainLooper());
    private String raw;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        raw = getSharedPreferences(CallNotifier.PREFS, MODE_PRIVATE).getString("ringing", null);
        if (raw == null) { finish(); return; }
        String name = "TÕÕLé", kind = "Appel vocal";
        try {
            JSONObject o = new JSONObject(raw);
            name = o.optString("fromName", "TÕÕLé");
            if (o.optBoolean("video")) kind = "Appel vidéo";
        } catch (Exception e) { }

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#0b1d3a"));
        root.setPadding(48, 48, 48, 48);

        TextView t1 = new TextView(this);
        t1.setText(name);
        t1.setTextColor(Color.WHITE);
        t1.setTextSize(28);
        t1.setGravity(Gravity.CENTER);

        TextView t2 = new TextView(this);
        t2.setText(kind + " entrant…");
        t2.setTextColor(Color.parseColor("#B0C4DE"));
        t2.setTextSize(16);
        t2.setGravity(Gravity.CENTER);

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER);
        row.setPadding(0, 96, 0, 0);

        Button dec = new Button(this);
        dec.setText("Refuser");
        dec.setBackgroundColor(Color.parseColor("#e53935"));
        dec.setTextColor(Color.WHITE);

        Button acc = new Button(this);
        acc.setText("Répondre");
        acc.setBackgroundColor(Color.parseColor("#22c55e"));
        acc.setTextColor(Color.WHITE);

        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        lp.setMargins(16, 0, 16, 0);
        row.addView(dec, lp);
        row.addView(acc, lp);

        root.addView(t1);
        root.addView(t2);
        root.addView(row);
        setContentView(root);

        dec.setOnClickListener(v -> { CallNotifier.cancel(this); finish(); });
        acc.setOnClickListener(v -> accept());
        h.postDelayed(() -> { CallNotifier.cancel(this); finish(); }, 40000);
    }

    private void accept() {
        getSharedPreferences(CallNotifier.PREFS, MODE_PRIVATE).edit().putString("accepted", raw).apply();
        CallNotifier.cancel(this);
        try {
            KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && km != null) km.requestDismissKeyguard(this, null);
        } catch (Throwable t) { }
        Intent i = new Intent(this, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        startActivity(i);
        finish();
    }

    @Override
    protected void onDestroy() {
        h.removeCallbacksAndMessages(null);
        super.onDestroy();
    }
}
