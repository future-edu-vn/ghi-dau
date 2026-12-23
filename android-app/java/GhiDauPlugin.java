package vn.ghidau.app;

import android.Manifest;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.location.Address;
import android.location.Geocoder;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.OrientationEventListener;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.WebViewListener;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Các việc trang web không tự làm được: lưu vào thư viện, chia sẻ, in, tra địa chỉ, hướng cầm máy, nút Quay lại. */
@CapacitorPlugin(
    name = "GhiDau",
    permissions = @Permission(alias = "luu", strings = { Manifest.permission.WRITE_EXTERNAL_STORAGE })
)
public class GhiDauPlugin extends Plugin {

    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private OrientationEventListener huong;
    private int gocCu = -1;
    private static long lanDungLai = 0;

    @Override
    public void load() {
        File[] cu = thuMuc().listFiles();
        if (cu != null) for (File f : cu) xoa(f);

        // Máy ít RAM có thể tắt tiến trình hiển thị của WebView. Không xử lý thì Android tắt luôn cả app, nên dựng lại màn hình
        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                boolean vang = Build.VERSION.SDK_INT >= 26 && d.didCrash();
                BaoLoi.ghi(getContext(), vang ? "Tiến trình hiển thị của WebView bị văng" : "Hệ thống tắt tiến trình hiển thị của WebView, thường do thiếu bộ nhớ");
                long gio = System.currentTimeMillis();
                if (gio - lanDungLai < 15000) return false; // lặp lại liên tục thì để app đóng, tránh vòng lặp
                lanDungLai = gio;
                getActivity().runOnUiThread(() -> getActivity().recreate());
                return true;
            }
        });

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
    }

    @Override
    protected void handleOnPause() {
        if (huong != null) huong.disable();
    }

    @Override
    protected void handleOnDestroy() {
        io.shutdown();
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
            try (OutputStream o = new FileOutputStream(tam(call), true)) {
                o.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
                call.resolve();
            } catch (Exception e) {
                call.reject("Không ghi được tệp tạm", e);
            }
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
            boolean anh = mime.startsWith("image/");
            Uri uri = ghiDe(f, call.getString("replace", ""));
            if (uri != null) {
                // Đã ghi đè xong
            } else if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver r = getContext().getContentResolver();
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, ten);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, (anh ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS) + "/" + muc);
                v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                uri = r.insert(anh ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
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
                File d = new File(Environment.getExternalStoragePublicDirectory(anh ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS), muc);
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
}
