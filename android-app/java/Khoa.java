package vn.ghidau.app;

import android.os.SystemClock;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import java.nio.charset.StandardCharsets;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.Signature;
import java.security.cert.Certificate;
import java.security.spec.ECGenParameterSpec;

/**
 * Khóa ký mã xác thực ảnh. Khóa tạo và nằm trong chip bảo mật của điện thoại, app cũng không đọc ra được.
 * Google chứng thực khóa thuộc ứng dụng nào và máy có bị mở khóa không; xem web/xacthuc.js.
 */
final class Khoa {

    private static final String CHUNG_THUC = "ghidau-xt1", THUONG = "ghidau-xt0", THACH = "GhiDau 1";
    private static long thuLuc = Long.MIN_VALUE / 2;

    private Khoa() {}

    private static KeyStore kho() throws Exception {
        KeyStore k = KeyStore.getInstance("AndroidKeyStore");
        k.load(null);
        return k;
    }

    private static void tao(String ten, boolean chungThuc) throws Exception {
        KeyGenParameterSpec.Builder b = new KeyGenParameterSpec.Builder(ten, KeyProperties.PURPOSE_SIGN)
            .setAlgorithmParameterSpec(new ECGenParameterSpec("secp256r1"))
            .setDigests(KeyProperties.DIGEST_SHA256);
        if (chungThuc) b.setAttestationChallenge(THACH.getBytes(StandardCharsets.UTF_8));
        KeyPairGenerator g = KeyPairGenerator.getInstance(KeyProperties.KEY_ALGORITHM_EC, "AndroidKeyStore");
        g.initialize(b.build());
        g.generateKeyPair();
    }

    /** Máy không chứng thực được (hoặc lần đầu chưa có mạng) thì tạm dùng khóa thường, 10 phút sau thử lại. */
    static synchronized String chuanBi() throws Exception {
        KeyStore k = kho();
        if (k.containsAlias(CHUNG_THUC)) return CHUNG_THUC;
        long n = SystemClock.elapsedRealtime();
        if (n - thuLuc > 600_000) {
            thuLuc = n;
            try {
                tao(CHUNG_THUC, true);
                return CHUNG_THUC;
            } catch (Exception e) {
                try {
                    k.deleteEntry(CHUNG_THUC);
                } catch (Exception ignored) {}
            }
        }
        if (!k.containsAlias(THUONG)) tao(THUONG, false);
        return THUONG;
    }

    static synchronized JSObject ky(String du) throws Exception {
        String ten = chuanBi();
        try {
            return ky(ten, du);
        } catch (Exception e) {
            // Khóa hỏng (hay gặp sau khi nâng cấp Android): bỏ đi, tạo lại một lần
            kho().deleteEntry(ten);
            thuLuc = Long.MIN_VALUE / 2;
            return ky(chuanBi(), du);
        }
    }

    private static JSObject ky(String ten, String du) throws Exception {
        KeyStore k = kho();
        Signature s = Signature.getInstance("SHA256withECDSA");
        s.initSign((PrivateKey) k.getKey(ten, null));
        s.update(du.getBytes(StandardCharsets.UTF_8));
        JSObject j = new JSObject();
        j.put("c", Base64.encodeToString(s.sign(), Base64.NO_WRAP));
        JSArray a = new JSArray();
        for (Certificate c : k.getCertificateChain(ten)) a.put(Base64.encodeToString(c.getEncoded(), Base64.NO_WRAP));
        j.put("cc", a);
        return j;
    }
}
