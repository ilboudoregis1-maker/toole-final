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

/* Affiche l'appel entrant en plein écran, même téléphone verrouillé. */
public class CallNotifier {
    static final String CH = "tooole_calls";
    static final int NID = 4242;
    static final String PREFS = "tcall";

    public static void show(Context ctx, Map<String, String> d) {
        try {
            String id = d.get("call_id");
            if (id == null || id.isEmpty()) return;
            boolean video = "1".equals(d.get("video"));
            String name = d.get("from_name") != null ? d.get("from_name") : "TÕÕLé";
            JSONObject o = new JSONObject();
            o.put("id", id);
            o.put("from", d.get("from"));
            o.put("fromName", name);
            o.put("video", video);
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("ringing", o.toString()).apply();

            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) {
                NotificationChannel ch = new NotificationChannel(CH, "Appels", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("Appels entrants TÕÕLé");
                AudioAttributes aa = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
                ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), aa);
                ch.enableVibration(true);
                ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }

            Intent full = new Intent(ctx, CallActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            PendingIntent fpi = PendingIntent.getActivity(ctx, 0, full, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

            Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, CH) : new Notification.Builder(ctx);
            b.setSmallIcon(R.drawable.ic_stat_toole)
             .setContentTitle("Appel entrant")
             .setContentText(name + (video ? " · vidéo" : " · vocal"))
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
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove("ringing").apply();
        } catch (Throwable t) { }
    }
}
