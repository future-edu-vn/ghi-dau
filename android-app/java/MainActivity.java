package vn.ghidau.app;

import android.os.Build;
import android.os.Bundle;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    private static long lanDungLai = 0;

    @Override
    public void onCreate(Bundle state) {
        BaoLoi.cai(this);
        registerPlugin(GhiDauPlugin.class);
        // Máy ít RAM có thể tắt tiến trình hiển thị của WebView. Không xử lý thì Android tắt luôn cả app, nên dựng lại màn hình.
        // Phải đăng ký qua bridgeBuilder: đăng ký trong plugin sẽ bị Capacitor ghi đè.
        bridgeBuilder.addWebViewListener(new WebViewListener() {
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                boolean vang = Build.VERSION.SDK_INT >= 26 && d.didCrash();
                BaoLoi.ghi(getApplicationContext(), vang ? "Tiến trình hiển thị của WebView bị văng" : "Hệ thống tắt tiến trình hiển thị của WebView, thường do thiếu bộ nhớ");
                long gio = System.currentTimeMillis();
                if (gio - lanDungLai < 15000) return false; // lặp lại liên tục thì để app đóng, tránh vòng lặp
                lanDungLai = gio;
                v.post(MainActivity.this::recreate);
                return true;
            }
        });
        super.onCreate(state);
    }
}
