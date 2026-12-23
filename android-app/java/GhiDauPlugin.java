package vn.ghidau.app;

import android.Manifest;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.os.SystemClock;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.OrientationEventListener;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/** Các việc trang web không tự làm được: lưu vào thư viện, chia sẻ, in, tra địa chỉ, hướng cầm máy, nút Quay lại. */
@CapacitorPlugin(
    name = "GhiDau",
    permissions = {
        @Permission(alias = "luu", strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE }),
        @Permission(alias = "vitri", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION })
    }
)
public class GhiDauPlugin extends Plugin implements LocationListener {

    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final ExecutorService tieng = Executors.newSingleThreadExecutor();
    private final NenAm nenAm = new NenAm();
    private final ExecutorService khoa = Executors.newSingleThreadExecutor();
    private OrientationEventListener huong;
    private int gocCu = -1;

    @Override
    public void load() {
        layGio();
        // Tạo khóa ký sẵn ở lần mở đầu tiên, để tấm ảnh đầu không phải chờ
        khoa.execute(() -> {
            try {
                Khoa.chuanBi();
            } catch (Exception ignored) {}
        });
        File[] cu = thuMuc().listFiles();
        if (cu != null) for (File f : cu) xoa(f);

        huong = new OrientationEventListener(getContext()) {
            @Override
            public void onOrientationChanged(int d) {
                if (d == ORIENTATION_UNKNOWN) return;
                int goc = ((d + 45) / 90 % 4) * 90;
                // Vùng đệm 15 độ để dấu không nhảy qua lại khi cầm máy chéo
                int lech = Math.abs(d - goc);
                if (Math.min(lech, 360 - lech) > 30) return;
                int man = getActivity().getWindowManager().getDefaultDisplay().getRotation() * 90;
                int g = (goc + man) % 360;
                if (g == gocCu) return;
                gocCu = g;
                bridge.triggerWindowJSEvent("ghidauhuong", "{\"goc\":" + g + "}");
            }
        };
        getActivity().runOnUiThread(() ->
            getActivity().getOnBackPressedDispatcher().addCallback(getActivity(), new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    bridge.getWebView().evaluateJavascript("!!(window.gdBack&&window.gdBack())", v -> {
                        if (!"true".equals(v)) getActivity().moveTaskToBack(true);
                    });
                }
            })
        );
    }

    @Override
    protected void handleOnResume() {
        gocCu = -1;
        if (huong != null && huong.canDetectOrientation()) huong.enable();
        layGio();
        if (muonVT) theoDoi();
    }

    @Override
    protected void handleOnPause() {
        if (huong != null) huong.disable();
        thoiVT();
    }

    @Override
    protected void handleOnDestroy() {
        thoiVT();
        io.shutdown();
        khoa.shutdown();
        tieng.execute(nenAm::tat);
        tieng.shutdown();
    }

    private File thuMuc() {
        File f = new File(getContext().getCacheDir(), "ghidau");
        f.mkdirs();
        return f;
    }

    private static void xoa(File f) {
        File[] con = f.listFiles();
        if (con != null) for (File c : con) xoa(c);
        f.delete();
    }

    private File tam(PluginCall call) throws IOException {
        String id = call.getString("id", "");
        if (id == null || !id.matches("[A-Za-z0-9_]{1,60}")) throw new IOException("id");
        return new File(thuMuc(), id);
    }

    /** Tên tệp, tên thư mục chỉ giữ ký tự an toàn. */
    private static String sach(String s, String macDinh) {
        s = s == null ? "" : s.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").replaceAll("^[. ]+|[. ]+$", "");
        if (s.length() > 120) s = s.substring(s.length() - 120);
        return s.isEmpty() ? macDinh : s;
    }

    private static void chep(InputStream in, OutputStream out) throws IOException {
        byte[] b = new byte[65536];
        int n;
        while ((n = in.read(b)) > 0) out.write(b, 0, n);
        out.flush();
    }

    @PluginMethod
    public void write(PluginCall call) {
        io.execute(() -> {
            long pos = call.getData().optLong("pos", -1);
            try {
                byte[] b = Base64.decode(call.getString("data", ""), Base64.DEFAULT);
                if (pos < 0) {
                    try (OutputStream o = new FileOutputStream(tam(call), true)) {
                        o.write(b);
                    }
                } else {
                    // Video ghi lại vài byte ở đầu tệp khi kết thúc, nên phải ghi đúng vị trí
                    try (RandomAccessFile o = new RandomAccessFile(tam(call), "rw")) {
                        o.seek(pos);
                        o.write(b);
                    }
                }
                call.resolve();
            } catch (Exception e) {
                call.reject("Không ghi được tệp tạm", e);
            }
        });
    }

    /** Mã băm SHA-256 và độ dài của tệp tạm. */
    @PluginMethod
    public void bam(PluginCall call) {
        io.execute(() -> {
            try (InputStream in = new FileInputStream(tam(call))) {
                MessageDigest m = MessageDigest.getInstance("SHA-256");
                byte[] b = new byte[1 << 18];
                long t = 0;
                for (int n; (n = in.read(b)) > 0; t += n) m.update(b, 0, n);
                JSObject j = new JSObject();
                j.put("bam", Base64.encodeToString(m.digest(), Base64.NO_WRAP));
                j.put("n", t);
                call.resolve(j);
            } catch (Exception e) {
                call.reject("Không đọc được tệp tạm", e);
            }
        });
    }

    /** Nén âm thanh của video. bat: mở bộ nén; data: PCM 16 bit; het: gói cuối. */
    @PluginMethod
    public void am(PluginCall call) {
        tieng.execute(() -> {
            try {
                if (Boolean.TRUE.equals(call.getBoolean("bat"))) {
                    nenAm.bat(call.getInt("tanSo", 48000), call.getInt("kenh", 1));
                    call.resolve();
                } else call.resolve(nenAm.nen(Base64.decode(call.getString("data", ""), Base64.DEFAULT), Boolean.TRUE.equals(call.getBoolean("het"))));
            } catch (Exception e) {
                nenAm.tat();
                call.reject("Không nén được âm thanh", e);
            }
        });
    }

    /** Giữ màn hình sáng trong lúc quay. */
    @PluginMethod
    public void sang(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on"));
        getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }

    @PluginMethod
    public void save(PluginCall call) {
        if (Build.VERSION.SDK_INT < 29 && getPermissionState("luu") != PermissionState.GRANTED) {
            requestPermissionForAlias("luu", call, "sauKhiXin");
            return;
        }
        io.execute(() -> luu(call));
    }

    @PermissionCallback
    private void sauKhiXin(PluginCall call) {
        if (getPermissionState("luu") == PermissionState.GRANTED) io.execute(() -> luu(call));
        else call.reject("Chưa được cấp quyền lưu");
    }

    /** Ảnh vừa sửa ghi chú: ghi đè đúng tệp cũ do app tạo, giữ nguyên tên. Không ghi được (người dùng đã xóa) thì trả về null để lưu tệp mới. */
    private Uri ghiDe(File f, String cu) {
        if (cu == null || cu.isEmpty()) return null;
        Uri u = Uri.parse(cu);
        boolean media = cu.startsWith("content://media/");
        if (!media && !(Build.VERSION.SDK_INT < 29 && "file".equals(u.getScheme()) && u.getPath() != null && new File(u.getPath()).isFile())) return null;
        try (InputStream in = new FileInputStream(f); OutputStream out = media ? getContext().getContentResolver().openOutputStream(u, "wt") : new FileOutputStream(u.getPath())) {
            if (out == null) return null;
            chep(in, out);
            return u;
        } catch (Exception e) {
            return null;
        }
    }

    private void luu(PluginCall call) {
        File f = null;
        try {
            f = tam(call);
            String ten = sach(call.getString("name"), "GhiDau");
            String mime = call.getString("mime", "application/octet-stream");
            String muc = sach(call.getString("folder"), "GhiDau");
            boolean anh = mime.startsWith("image/"), phim = mime.startsWith("video/");
            String goc = anh ? Environment.DIRECTORY_PICTURES : phim ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_DOWNLOADS;
            Uri uri = ghiDe(f, call.getString("replace", ""));
            if (uri != null) {
                // Đã ghi đè xong
            } else if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver r = getContext().getContentResolver();
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, ten);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, goc + "/" + muc);
                v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                uri = r.insert(anh ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : phim ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) throw new IOException("MediaStore");
                try (InputStream in = new FileInputStream(f); OutputStream out = r.openOutputStream(uri)) {
                    if (out == null) throw new IOException("MediaStore");
                    chep(in, out);
                } catch (IOException e) {
                    r.delete(uri, null, null);
                    throw e;
                }
                v.clear();
                v.put(MediaStore.MediaColumns.IS_PENDING, 0);
                r.update(uri, v, null, null);
            } else {
                File d = new File(Environment.getExternalStoragePublicDirectory(goc), muc);
                d.mkdirs();
                File o = new File(d, ten);
                int cham = ten.lastIndexOf('.');
                for (int i = 1; o.exists(); i++) o = new File(d, cham > 0 ? ten.substring(0, cham) + "_" + i + ten.substring(cham) : ten + "_" + i);
                try (InputStream in = new FileInputStream(f); OutputStream out = new FileOutputStream(o)) {
                    chep(in, out);
                }
                MediaScannerConnection.scanFile(getContext(), new String[] { o.getPath() }, new String[] { mime }, null);
                uri = Uri.fromFile(o);
            }
            JSObject j = new JSObject();
            j.put("uri", uri.toString());
            call.resolve(j);
        } catch (Exception e) {
            call.reject("Không lưu được", e);
        } finally {
            if (f != null) f.delete();
        }
    }

    @PluginMethod
    public void share(PluginCall call) {
        io.execute(() -> {
            try {
                // Giữ tên tệp thật để người nhận thấy đúng tên
                File d = new File(thuMuc(), "gui_" + System.currentTimeMillis());
                d.mkdirs();
                File o = new File(d, sach(call.getString("name"), "GhiDau"));
                if (!tam(call).renameTo(o)) throw new IOException("rename");
                Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", o);
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType(call.getString("mime", "*/*"));
                i.putExtra(Intent.EXTRA_STREAM, u);
                i.setClipData(ClipData.newRawUri("", u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().runOnUiThread(() -> {
                    getActivity().startActivity(Intent.createChooser(i, null));
                    call.resolve();
                });
            } catch (Exception e) {
                call.reject("Không chia sẻ được", e);
            }
        });
    }

    @PluginMethod
    public void print(PluginCall call) {
        final File f;
        try {
            f = tam(call);
        } catch (IOException e) {
            call.reject("Không in được", e);
            return;
        }
        final String ten = sach(call.getString("name"), "GhiDau.pdf");
        getActivity().runOnUiThread(() -> {
            PrintManager m = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
            if (m == null) {
                call.reject("Máy không hỗ trợ in");
                return;
            }
            m.print(ten, new PrintDocumentAdapter() {
                @Override
                public void onLayout(PrintAttributes a, PrintAttributes b, CancellationSignal c, LayoutResultCallback k, Bundle x) {
                    if (c.isCanceled()) k.onLayoutCancelled();
                    else k.onLayoutFinished(new PrintDocumentInfo.Builder(ten).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), false);
                }

                @Override
                public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal c, WriteResultCallback k) {
                    try (InputStream in = new FileInputStream(f); OutputStream out = new FileOutputStream(d.getFileDescriptor())) {
                        chep(in, out);
                        k.onWriteFinished(new PageRange[] { PageRange.ALL_PAGES });
                    } catch (IOException e) {
                        k.onWriteFailed(e.getMessage());
                    }
                }

                @Override
                public void onFinish() {
                    f.delete();
                }
            }, null);
            call.resolve();
        });
    }

    @PluginMethod
    public void loi(PluginCall call) {
        io.execute(() -> {
            JSObject j = new JSObject();
            j.put("may", Build.MANUFACTURER + " " + Build.MODEL);
            j.put("os", "Android " + Build.VERSION.RELEASE + " (API " + Build.VERSION.SDK_INT + ")");
            j.put("ds", BaoLoi.lay(getContext()).toString());
            call.resolve(j);
        });
        // WebView gắn bộ bắt lỗi riêng sau khi khởi động xong. Gắn lại lúc trang đã tải để bộ của app chạy trước, giữ được vị trí lỗi
        BaoLoi.cai(getContext());
    }

    /** Tra địa chỉ bằng dịch vụ có sẵn của Android; máy không có dịch vụ này thì trả về rỗng. */
    @PluginMethod
    public void geocode(PluginCall call) {
        io.execute(() -> {
            JSObject j = new JSObject();
            j.put("text", "");
            try {
                Double lat = call.getDouble("lat"), lon = call.getDouble("lon");
                if (lat != null && lon != null && Geocoder.isPresent()) {
                    List<Address> a = new Geocoder(getContext(), Locale.forLanguageTag(call.getString("lang", "vi"))).getFromLocation(lat, lon, 1);
                    if (a != null && !a.isEmpty() && a.get(0).getAddressLine(0) != null) j.put("text", a.get(0).getAddressLine(0));
                }
            } catch (Exception ignored) {}
            call.resolve(j);
        });
    }

    /** Ký nội dung mã xác thực. Xem Khoa.java. */
    @PluginMethod
    public void ky(PluginCall call) {
        String du = call.getString("du", "");
        khoa.execute(() -> {
            try {
                call.resolve(Khoa.ky(du));
            } catch (Exception e) {
                call.reject("Không ký được", e);
            }
        });
    }

    /* ---------- Giờ chuẩn ---------- */

    private void layGio() {
        Gio.lamMoi(getContext().getApplicationContext(), () -> bridge.triggerWindowJSEvent("ghidaugio", "{}"));
    }

    /** tin: giờ đã đối chiếu, 0 nếu chưa có. he: đồng hồ của máy. */
    @PluginMethod
    public void gio(PluginCall call) {
        layGio();
        JSObject j = new JSObject();
        j.put("tin", Gio.chuan(getContext()));
        j.put("nguon", Gio.nguon());
        j.put("he", System.currentTimeMillis());
        call.resolve(j);
    }

    /* ---------- Vị trí: nhận liên tục khi app đang mở, biết vị trí có phải giả lập không ---------- */

    private boolean muonVT = false, dangVT = false;
    private Location tot;

    private boolean coQuyenVT() {
        for (String q : new String[] { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION })
            if (ContextCompat.checkSelfPermission(getContext(), q) == PackageManager.PERMISSION_GRANTED) return true;
        return false;
    }

    @PluginMethod
    public void batVT(PluginCall call) {
        // Lúc mở app chỉ hỏi khi chưa từng từ chối; bấm nút vị trí thì luôn hỏi lại
        if (!coQuyenVT() && (Boolean.TRUE.equals(call.getBoolean("hoi")) || getPermissionState("vitri") != PermissionState.DENIED)) {
            requestPermissionForAlias("vitri", call, "sauVT");
            return;
        }
        sauVT(call);
    }

    @PermissionCallback
    private void sauVT(PluginCall call) {
        if (!coQuyenVT()) {
            call.reject("Chưa được cấp quyền vị trí");
            return;
        }
        getActivity().runOnUiThread(() -> {
            muonVT = true;
            if (theoDoi()) call.resolve();
            else call.reject("Định vị đang tắt. Chưa được cấp quyền dùng vị trí");
        });
    }

    private boolean theoDoi() {
        thoiVT();
        LocationManager m = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        if (m == null || !coQuyenVT()) return false;
        boolean bat = false;
        tot = null;
        for (String n : m.getAllProviders()) {
            if (LocationManager.PASSIVE_PROVIDER.equals(n)) continue;
            try {
                Location cu = m.getLastKnownLocation(n);
                if (cu != null && tuoi(cu) < 60_000) onLocationChanged(cu);
                m.requestLocationUpdates(n, 3000, 0, this, Looper.getMainLooper());
                dangVT = true;
                bat |= m.isProviderEnabled(n);
            } catch (SecurityException | IllegalArgumentException ignored) {
                // Chỉ được cấp vị trí gần đúng thì không dùng được GPS, vẫn dùng nguồn khác
            }
        }
        return bat;
    }

    private void thoiVT() {
        if (!dangVT) return;
        dangVT = false;
        LocationManager m = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        if (m != null) m.removeUpdates(this);
    }

    private static long tuoi(Location l) {
        return Math.max(0, SystemClock.elapsedRealtime() - l.getElapsedRealtimeNanos() / 1_000_000);
    }

    @SuppressWarnings("deprecation")
    private static boolean giaLap(Location l) {
        return Build.VERSION.SDK_INT >= 31 ? l.isMock() : l.isFromMockProvider();
    }

    @Override
    public void onLocationChanged(Location l) {
        boolean gia = giaLap(l);
        // Có vị trí giả lập thì báo ngay, không để nguồn khác che đi trong 30 giây
        if (!gia && tot != null) {
            if (giaLap(tot) && tuoi(tot) < 30_000) return;
            if (!giaLap(tot) && tuoi(tot) < 10_000 && l.getAccuracy() > tot.getAccuracy() * 1.3f) return;
        }
        tot = l;
        if (!gia && LocationManager.GPS_PROVIDER.equals(l.getProvider())
            && Gio.veTinh(getContext(), l.getTime(), l.getElapsedRealtimeNanos() / 1_000_000)) bridge.triggerWindowJSEvent("ghidaugio", "{}");
        JSObject j = new JSObject();
        j.put("lat", l.getLatitude());
        j.put("lon", l.getLongitude());
        j.put("acc", l.hasAccuracy() ? l.getAccuracy() : 0);
        j.put("tuoi", tuoi(l));
        j.put("gia", gia);
        bridge.triggerWindowJSEvent("ghidauvitri", j.toString());
    }

    // Android 10 trở xuống gọi các hàm này; thiếu thì app văng
    @Override
    public void onStatusChanged(String p, int s, Bundle b) {}

    @Override
    public void onProviderEnabled(String p) {}

    @Override
    public void onProviderDisabled(String p) {}

    /** Chia sẻ nhiều ảnh một lượt. */
    @PluginMethod
    public void shareN(PluginCall call) {
        io.execute(() -> {
            try {
                JSONArray a = new JSONArray(call.getString("ds", "[]"));
                File d = new File(thuMuc(), "gui_" + System.currentTimeMillis());
                d.mkdirs();
                ArrayList<Uri> us = new ArrayList<>();
                ClipData k = null;
                boolean coPhim = false, coAnh = false;
                for (int i = 0; i < a.length(); i++) {
                    JSONObject x = a.getJSONObject(i);
                    String co = x.optString("uri", "");
                    if (!co.isEmpty()) {
                        // Video đã nằm trong thư viện: gửi thẳng, không chép thêm
                        Uri v = Uri.parse(co);
                        if ("file".equals(v.getScheme())) v = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", new File(v.getPath()));
                        us.add(v);
                        coPhim = true;
                        if (k == null) k = ClipData.newRawUri("", v);
                        else k.addItem(new ClipData.Item(v));
                        continue;
                    }
                    coAnh = true;
                    String id = x.getString("id");
                    if (!id.matches("[A-Za-z0-9_]{1,60}")) throw new IOException("id");
                    File o = new File(d, sach(x.getString("name"), "GhiDau.jpg"));
                    if (!new File(thuMuc(), id).renameTo(o)) throw new IOException("rename");
                    Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", o);
                    us.add(u);
                    if (k == null) k = ClipData.newRawUri("", u);
                    else k.addItem(new ClipData.Item(u));
                }
                if (us.isEmpty()) throw new IOException("rỗng");
                Intent i = new Intent(us.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND);
                i.setType(!coPhim ? "image/jpeg" : coAnh ? "*/*" : "video/mp4");
                if (us.size() > 1) i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, us);
                else i.putExtra(Intent.EXTRA_STREAM, us.get(0));
                i.setClipData(k);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().runOnUiThread(() -> {
                    getActivity().startActivity(Intent.createChooser(i, null));
                    call.resolve();
                });
            } catch (Exception e) {
                call.reject("Không chia sẻ được", e);
            }
        });
    }
}
