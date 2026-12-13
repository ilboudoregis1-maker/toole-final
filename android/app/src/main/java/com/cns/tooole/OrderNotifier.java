package com.cns.tooole;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import java.util.Map;
import org.json.JSONObject;

/* Demande de commande : écran plein écran avec les deux réponses, même téléphone verrouillé. */
public class OrderNotifier {
    static final String CH = "tooole_orders";
    static final int NID = 4243;

    public static void show(Context ctx, Map<String, String> d) {
        try {
            String oid = d.get("order_id");
            if (oid == null || oid.isEmpty()) return;
            String lang = ctx.getSharedPreferences(CallNotifier.PREFS, Context.MODE_PRIVATE).getString("lang", "fr");
            boolean en = "en".equals(lang);
            String product = d.get("product_name") != null ? d.get("product_name") : "";
            String price = d.get("price") != null ? d.get("price") : "";
            String from = d.get("from_name") != null ? d.get("from_name") : "";
            JSONObject o = new JSONObject();
            o.put("order_id", oid);
            o.put("ring_id", d.get("ring_id") != null ? d.get("ring_id") : "");
            o.put("conv_id", d.get("conv_id") != null ? d.get("conv_id") : "");
            o.put("product_name", product);
            o.put("price", price);
            o.put("from_name", from);
            ctx.getSharedPreferences(CallNotifier.PREFS, Context.MODE_PRIVATE).edit().putString("order_ringing", o.toString()).apply();

            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel ch = new NotificationChannel(CH, en ? "Orders" : "Commandes", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription(en ? "Order requests" : "Demandes de commande");
                AudioAttributes aa = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
                ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), aa);
                ch.enableVibration(true);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }

            Intent full = new Intent(ctx, OrderActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent fpi = PendingIntent.getActivity(ctx, 1, full, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

            String title = en ? "Order request" : "Demande de commande";
            String text = product + (price.isEmpty() ? "" : " · " + price + " FCFA");
            Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, CH) : new Notification.Builder(ctx);
            b.setSmallIcon(R.drawable.ic_stat_toole)
             .setContentTitle(title)
             .setContentText(text)
             .setCategory(Notification.CATEGORY_CALL)
             .setPriority(Notification.PRIORITY_MAX)
             .setOngoing(true)
             .setAutoCancel(false)
             .setVisibility(Notification.VISIBILITY_PUBLIC)
             .setFullScreenIntent(fpi, true)
             .setContentIntent(fpi);
            if (Build.VERSION.SDK_INT < 26) {
                b.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE));
                b.setVibrate(new long[]{0, 500, 300, 500});
            }
            Notification n = b.build();
            n.flags |= Notification.FLAG_INSISTENT;
            nm.notify(NID, n);
        } catch (Throwable t) { }
    }

    public static void cancel(Context ctx) {
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            nm.cancel(NID);
            ctx.getSharedPreferences(CallNotifier.PREFS, Context.MODE_PRIVATE).edit().remove("order_ringing").apply();
        } catch (Throwable t) { }
    }
}
