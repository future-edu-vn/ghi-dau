package vn.ghidau.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.provider.Settings;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.URL;
import java.nio.ByteBuffer;
import java.security.SecureRandom;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Giờ chuẩn, không phụ thuộc đồng hồ của máy.
 * Mốc giờ lấy từ máy chủ giờ hoặc vệ tinh, sau đó đếm tiếp bằng đồng hồ chạy từ lúc bật máy (người dùng không chỉnh được).
 * Khởi động lại máy thì phải lấy mốc mới.
 */
final class Gio {

    private static final long TOI_THIEU = 1767225600000L; // 01/01/2026: mốc nhỏ hơn chắc chắn sai
    private static final long LAM_MOI = 6 * 3600_000L, THU_LAI = 20_000L;
    private static final ExecutorService MANG = Executors.newSingleThreadExecutor();
    private static long utc = 0, may = 0, hoiLuc = -THU_LAI;
    private static boolean tuMang = false, daDoc = false;

    private Gio() {}

    private static SharedPreferences kho(Context c) {
        return c.getSharedPreferences("gio", Context.MODE_PRIVATE);
    }

    private static int lanBat(Context c) {
        return Settings.Global.getInt(c.getContentResolver(), Settings.Global.BOOT_COUNT, -1);
    }

    private static synchronized void doc(Context c) {
        if (daDoc) return;
        daDoc = true;
        SharedPreferences k = kho(c);
        int b = lanBat(c);
        if (b >= 0 && k.getInt("bat", -2) == b && SystemClock.elapsedRealtime() >= k.getLong("may", Long.MAX_VALUE)) {
            utc = k.getLong("utc", 0);
            may = k.getLong("may", 0);
            tuMang = k.getBoolean("mang", false);
        }
    }

    /** Giờ chuẩn hiện tại (mili giây UTC), 0 nếu chưa có mốc. */
    static synchronized long chuan(Context c) {
        doc(c);
        return utc == 0 ? 0 : utc + SystemClock.elapsedRealtime() - may;
    }

    static synchronized String nguon() {
        return utc == 0 ? "" : tuMang ? "mang" : "vetinh";
    }

    private static synchronized void dat(Context c, long u, long m, boolean mang) {
        if (u < TOI_THIEU) return;
        utc = u;
        may = m;
        tuMang = mang;
        kho(c).edit().putLong("utc", u).putLong("may", m).putBoolean("mang", mang).putInt("bat", lanBat(c)).apply();
    }

    /** Giờ vệ tinh chỉ dùng khi chưa có giờ mạng, vì một số máy cũ báo sai ngày do bộ đếm tuần của GPS. */
    static boolean veTinh(Context c, long u, long luc) {
        boolean moi;
        synchronized (Gio.class) {
            doc(c);
            if (utc != 0 && tuMang) return false;
            moi = utc == 0;
        }
        dat(c, u, luc, false);
        return moi && chuan(c) != 0;
    }

    /** Hỏi máy chủ giờ nếu chưa có mốc hoặc mốc đã cũ. xong chạy khi vừa có mốc mới. */
    static void lamMoi(Context c, Runnable xong) {
        synchronized (Gio.class) {
            doc(c);
            long n = SystemClock.elapsedRealtime();
            if (utc != 0 && tuMang && n - may < LAM_MOI) return;
            if (n - hoiLuc < THU_LAI) return;
            hoiLuc = n;
        }
        MANG.execute(() -> {
            if (ntp(c, "time.android.com") || ntp(c, "time.cloudflare.com") || http(c, "https://www.cloudflare.com/cdn-cgi/trace") || http(c, "https://api.github.com/")) xong.run();
        });
    }

    private static boolean ntp(Context c, String ten) {
        try (DatagramSocket s = new DatagramSocket()) {
            s.setSoTimeout(3000);
            byte[] b = new byte[48];
            long so = new SecureRandom().nextLong();
            b[0] = 0x23; // NTP v4, máy khách
            ByteBuffer.wrap(b).putLong(40, so);
            InetAddress d = InetAddress.getByName(ten);
            long t0 = SystemClock.elapsedRealtime();
            s.send(new DatagramPacket(b, 48, d, 123));
            DatagramPacket p = new DatagramPacket(new byte[48], 48);
            s.receive(p);
            long t1 = SystemClock.elapsedRealtime();
            if (t1 - t0 > 2000) return false;
            ByteBuffer r = ByteBuffer.wrap(p.getData());
            int tang = r.get(1) & 255;
            // Đúng câu trả lời cho câu hỏi vừa gửi, từ máy chủ đã đồng bộ
            if (p.getLength() < 48 || (r.get(0) & 7) != 4 || (r.get(0) & 0xC0) == 0xC0 || tang < 1 || tang > 15 || r.getLong(24) != so) return false;
            long giay = r.getInt(40) & 0xFFFFFFFFL, le = r.getInt(44) & 0xFFFFFFFFL;
            if (giay == 0) return false;
            if ((giay & 0x80000000L) == 0) giay += 0x100000000L; // sau tháng 02/2036
            dat(c, (giay - 2208988800L) * 1000 + (le * 1000 >>> 32) + (t1 - t0) / 2, t1, true);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Mạng chặn cổng giờ thì lấy giờ trong phần đầu trả lời của trang web. Sai số khoảng một giây.
     *  Thêm số ngẫu nhiên và bỏ câu trả lời có Age, vì trang được lưu đệm sẽ mang giờ cũ. */
    private static boolean http(Context c, String trang) {
        HttpURLConnection h = null;
        try {
            h = (HttpURLConnection) new URL(trang + "?" + new SecureRandom().nextInt(1 << 30)).openConnection();
            h.setRequestMethod("HEAD");
            h.setConnectTimeout(5000);
            h.setReadTimeout(5000);
            h.setUseCaches(false);
            long t0 = SystemClock.elapsedRealtime();
            h.getResponseCode();
            if (SystemClock.elapsedRealtime() - t0 > 4000) return false; // trả lời quá muộn thì giờ không còn đúng
            if (h.getHeaderFieldInt("Age", 0) > 0) return false;
            long u = h.getHeaderFieldDate("Date", 0);
            if (u < TOI_THIEU) return false;
            dat(c, u + 500, SystemClock.elapsedRealtime(), true);
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            if (h != null) h.disconnect();
        }
    }
}
