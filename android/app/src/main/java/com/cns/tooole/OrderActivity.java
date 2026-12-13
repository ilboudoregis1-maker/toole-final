package com.cns.tooole;

import android.app.Activity;
import android.content.SharedPreferences;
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
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/* Écran plein écran d'une demande de commande, avec les deux réponses. */
public class OrderActivity extends Activity {
    static final String BASE = "https://jbjeqxubpqqypysfsubd.supabase.co";
    private final Handler h = new Handler(Looper.getMainLooper());
    private JSONObject o;
    private boolean en = false;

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

        SharedPreferences p = getSharedPreferences(CallNotifier.PREFS, MODE_PRIVATE);
        String raw = p.getString("order_ringing", null);
        if (raw == null) { finish(); return; }
        try { o = new JSONObject(raw); } catch (Exception e) { finish(); return; }
        en = "en".equals(p.getString("lang", "fr"));

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setBackgroundColor(Color.parseColor("#0b1f3a"));
        root.setPadding(48, 48, 48, 48);

        TextView t0 = new TextView(this);
        t0.setText(en ? "ORDER REQUEST · TÕÕLé" : "DEMANDE DE COMMANDE · TÕÕLé");
        t0.setTextColor(Color.parseColor("#B0C4DE"));
        t0.setTextSize(13);
        t0.setGravity(Gravity.CENTER);

        TextView t1 = new TextView(this);
        t1.setText(o.optString("product_name", ""));
        t1.setTextColor(Color.WHITE);
        t1.setTextSize(24);
        t1.setGravity(Gravity.CENTER);

        String price = o.optString("price", "");
        TextView t2 = new TextView(this);
        t2.setText((price.isEmpty() ? "" : price + " FCFA") + "\n" + o.optString("from_name", ""));
        t2.setTextColor(Color.parseColor("#FDE68A"));
        t2.setTextSize(16);
        t2.setGravity(Gravity.CENTER);

        Button avail = new Button(this);
        avail.setText(en ? "Available for this product" : "Je suis à votre disponibilité pour ce produit");
        avail.setBackgroundColor(Color.parseColor("#16a34a"));
        avail.setTextColor(Color.WHITE);

        Button later = new Button(this);
        later.setText(en ? "I'll get back to you later" : "Je vous fais signe plus tard");
        later.setBackgroundColor(Color.parseColor("#e2e8f0"));
        later.setTextColor(Color.parseColor("#0f172a"));

        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.setMargins(0, 24, 0, 0);

        root.addView(t0);
        root.addView(t1);
        root.addView(t2);
        root.addView(avail, lp);
        root.addView(later, lp);
        setContentView(root);

        avail.setOnClickListener(v -> answer("disponible"));
        later.setOnClickListener(v -> answer("plus_tard"));
        h.postDelayed(() -> { OrderNotifier.cancel(this); finish(); }, 60000);
    }

    private void answer(String ans) {
        final String order = o.optString("order_id", "");
        final String conv = o.optString("conv_id", "");
        final String ring = o.optString("ring_id", "");
        OrderNotifier.cancel(this);
        final SharedPreferences p = getSharedPreferences(CallNotifier.PREFS, MODE_PRIVATE);
        final String lang = p.getString("lang", "fr");
        final String token = p.getString("auth_token", "");
        final String apikey = p.getString("apikey", "");
        final String uid = p.getString("uid", "");
        try {
            JSONObject pend = new JSONObject();
            pend.put("order_id", order);
            pend.put("ring_id", ring);
            pend.put("conv_id", conv);
            pend.put("answer", ans);
            p.edit().putString("order_pending", pend.toString()).apply();
        } catch (Exception e) { }
        new Thread(() -> {
            try {
                int code = send(BASE + "/rest/v1/rpc/order_answer", apikey, token,
                    "{\"p_order\":" + order + ",\"p_answer\":\"" + ans + "\"}");
                if (code >= 200 && code < 300) {
                    p.edit().remove("order_pending").apply();
                    String txt;
                    if (ans.equals("disponible")) {
                        txt = "en".equals(lang) ? "✅ I'm available for this product." : "✅ Je suis à votre disponibilité pour ce produit.";
                    } else {
                        txt = "en".equals(lang) ? "⏳ I'll get back to you later about this product." : "⏳ Je vous fais signe plus tard pour ce produit.";
                    }
                    if (!conv.isEmpty()) {
                        send(BASE + "/rest/v1/vente_msg", apikey, token,
                            "{\"conv_id\":" + conv + ",\"sender\":\"" + uid + "\",\"body\":\"" + txt + "\"}");
                    }
                }
            } catch (Exception e) { }
        }).start();
        finish();
    }

    static int send(String u, String apikey, String token, String body) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setRequestMethod("POST");
        c.setConnectTimeout(15000);
        c.setReadTimeout(15000);
        c.setDoOutput(true);
        c.setRequestProperty("apikey", apikey);
        c.setRequestProperty("Authorization", "Bearer " + token);
        c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        c.setRequestProperty("Prefer", "return=minimal");
        byte[] bytes = body.getBytes("UTF-8");
        OutputStream os = c.getOutputStream();
        os.write(bytes);
        os.close();
        int code = c.getResponseCode();
        c.disconnect();
        return code;
    }

    @Override
    protected void onDestroy() {
        h.removeCallbacksAndMessages(null);
        super.onDestroy();
    }
}
