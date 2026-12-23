package vn.ghidau.app;

import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import org.json.JSONArray;
import org.json.JSONObject;

/** Ghi lại lỗi làm app văng để lần mở sau trang web đọc. Chỉ giữ tên lỗi và vị trí trong mã, bỏ hết nội dung thông điệp. */
final class BaoLoi {

    private BaoLoi() {}

    private static File tep(Context c) {
        return new File(c.getFilesDir(), "loi-vang.txt");
    }

    static void cai(Context c0) {
        final Context c = c0.getApplicationContext();
        final Thread.UncaughtExceptionHandler cu = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            try (FileOutputStream o = new FileOutputStream(tep(c))) {
                StringBuilder s = new StringBuilder();
                for (Throwable x = e; x != null && s.length() < 5000; x = x.getCause() == x ? null : x.getCause()) {
                    s.append(x == e ? "" : "Caused by: ").append(x.getClass().getName()).append('\n');
                    int n = 0;
                    for (StackTraceElement d : x.getStackTrace()) if (n++ < 25) s.append("at ").append(d).append('\n');
                }
                o.write(s.toString().getBytes("UTF-8"));
            } catch (Throwable ignored) {}
            if (cu != null) cu.uncaughtException(t, e);
        });
    }

    static void ghi(Context c, String chiTiet) {
        c.getSharedPreferences("bao-loi", 0).edit().putString("webview", chiTiet).commit();
    }

    /** Trả về các lỗi của lần chạy trước rồi xóa. */
    static JSONArray lay(Context c) {
        JSONArray a = new JSONArray();
        File f = tep(c);
        try {
            if (f.exists()) {
                byte[] b = new byte[(int) Math.min(f.length(), 6000)];
                int n;
                try (FileInputStream i = new FileInputStream(f)) {
                    n = i.read(b);
                }
                if (n > 0) them(a, "android", new String(b, 0, n, "UTF-8"));
            }
        } catch (Exception ignored) {}
        f.delete();
        try {
            SharedPreferences p = c.getSharedPreferences("bao-loi", 0);
            String w = p.getString("webview", "");
            if (!w.isEmpty()) {
                them(a, "webview", w);
                p.edit().remove("webview").commit();
            }
        } catch (Exception ignored) {}
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                SharedPreferences p = c.getSharedPreferences("bao-loi", 0);
                long truoc = p.getLong("moc", 0), moi = truoc;
                for (ApplicationExitInfo x : ((ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE)).getHistoricalProcessExitReasons(null, 0, 8)) {
                    if (x.getTimestamp() <= truoc) continue;
                    moi = Math.max(moi, x.getTimestamp());
                    if (x.getReason() == ApplicationExitInfo.REASON_CRASH_NATIVE && a.length() == 0) them(a, "webview-native", "Văng trong mã máy, tín hiệu " + x.getStatus());
                    else if (x.getReason() == ApplicationExitInfo.REASON_ANR) them(a, "treo", "Ứng dụng không phản hồi (ANR)");
                }
                p.edit().putLong("moc", moi).apply();
            } catch (Exception ignored) {}
        }
        return a;
    }

    private static void them(JSONArray a, String o, String d) throws Exception {
        a.put(new JSONObject().put("where", o).put("detail", d));
    }
}
