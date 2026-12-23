package vn.ghidau.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle state) {
        BaoLoi.cai(this);
        registerPlugin(GhiDauPlugin.class);
        super.onCreate(state);
        // WebView gắn bộ bắt lỗi riêng khi khởi tạo; gắn lại để bộ của app chạy trước và giữ được vị trí lỗi
        BaoLoi.cai(this);
    }
}
