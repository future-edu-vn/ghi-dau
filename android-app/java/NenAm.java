package vn.ghidau.app;

import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaFormat;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import java.nio.ByteBuffer;

/** Nén âm thanh AAC bằng bộ nén của Android. Nhiều bản WebView không tự nén được AAC, còn Opus thì nhiều ứng dụng không phát được. */
final class NenAm {

    private MediaCodec may;
    private int tanSo, kenh;
    private long mau;

    void bat(int tanSo, int kenh) throws Exception {
        tat();
        this.tanSo = tanSo;
        this.kenh = kenh;
        mau = 0;
        MediaFormat f = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, tanSo, kenh);
        f.setInteger(MediaFormat.KEY_BIT_RATE, 96000);
        f.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
        f.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
        may = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
        may.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
        may.start();
    }

    /** Nhận PCM 16 bit, trả về các khung AAC đã xong. asc: phần mô tả bộ giải mã, có ở lần đầu. */
    JSObject nen(byte[] pcm, boolean het) {
        if (may == null) throw new IllegalStateException("chưa bật");
        JSObject j = new JSObject();
        JSArray ds = new JSArray();
        int o = 0;
        for (int cho = 0; o < pcm.length && cho < 200; ) {
            int i = may.dequeueInputBuffer(10_000);
            if (i >= 0) {
                ByteBuffer b = may.getInputBuffer(i);
                int n = Math.min(b.remaining(), pcm.length - o);
                n -= n % (2 * kenh);
                b.put(pcm, o, n);
                may.queueInputBuffer(i, 0, n, mau * 1_000_000 / tanSo, 0);
                mau += n / (2 * kenh);
                o += n;
            } else cho++;
            rut(j, ds, 0);
        }
        if (het) {
            for (int cho = 0; cho < 100; cho++) {
                int i = may.dequeueInputBuffer(10_000);
                if (i >= 0) {
                    may.queueInputBuffer(i, 0, 0, mau * 1_000_000 / tanSo, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                    break;
                }
                rut(j, ds, 0);
            }
            for (int cho = 0; cho < 200 && !rut(j, ds, 10_000); cho++);
            tat();
        } else rut(j, ds, 0);
        j.put("ds", ds);
        return j;
    }

    private boolean rut(JSObject j, JSArray ds, long doi) {
        MediaCodec.BufferInfo t = new MediaCodec.BufferInfo();
        while (true) {
            int i = may.dequeueOutputBuffer(t, doi);
            if (i == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                ByteBuffer c = may.getOutputFormat().getByteBuffer("csd-0");
                if (c != null) j.put("asc", ma(c));
            } else if (i >= 0) {
                ByteBuffer b = may.getOutputBuffer(i);
                b.position(t.offset).limit(t.offset + t.size);
                if (t.size > 0) {
                    if ((t.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) j.put("asc", ma(b));
                    else ds.put(ma(b));
                }
                may.releaseOutputBuffer(i, false);
                if ((t.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) return true;
            } else return false;
        }
    }

    private static String ma(ByteBuffer b) {
        byte[] u = new byte[b.remaining()];
        b.duplicate().get(u);
        return Base64.encodeToString(u, Base64.NO_WRAP);
    }

    void tat() {
        if (may == null) return;
        try {
            may.stop();
        } catch (Exception ignored) {}
        may.release();
        may = null;
    }
}
