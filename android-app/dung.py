"""Dựng dự án Android: chép web, tạo dự án Capacitor, gắn phần Java, quyền, biểu tượng, số bản.
Biến môi trường: BUILD (số bản), CHANNEL (apk | play), THU=1 cho bản thử có gỡ lỗi."""
import json, os, pathlib, re, shutil, subprocess
from PIL import Image

H = pathlib.Path(__file__).parent; G = H.parent
B = int(os.environ.get("BUILD") or 0); K = "play" if os.environ.get("CHANNEL") == "play" else "apk"; THU = os.environ.get("THU") == "1"
W = H / "www"; A = H / "android"; M = A / "app/src/main"
run = lambda *a: subprocess.run(a, cwd=H, check=True)

def thay(f, a, b):
    s = f.read_text(encoding="utf-8")
    assert a in s, f"{f.name}: không thấy {a!r}"
    f.write_text(s.replace(a, b, 1), encoding="utf-8")

assert (G / "web/xacthuc.js").read_bytes() == (G / "docs/xacthuc.js").read_bytes(), "docs/xacthuc.js phải giống web/xacthuc.js"
shutil.rmtree(W, ignore_errors=True); shutil.copytree(G / "web", W)
i = W / "index.html"
thay(i, '<script src="app.js"></script>', '<script src="apk-info.js"></script><script src="app.js"></script>')
(W / "apk-info.js").write_text("window.APK_INFO=" + json.dumps({"build": B, "channel": K}) + ";\n")
if THU:
    c = H / "capacitor.config.json"; thay(c, '"webContentsDebuggingEnabled": false', '"webContentsDebuggingEnabled": true')

shutil.rmtree(A, ignore_errors=True)
run("npx", "cap", "add", "android"); run("npx", "cap", "sync", "android")
for f in (H / "java").glob("*.java"):
    shutil.copy(f, M / "java/vn/ghidau/app" / f.name)

man = M / "AndroidManifest.xml"
thay(man, "</manifest>", """    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="28" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.location" android:required="false" />
    <uses-feature android:name="android.hardware.location.gps" android:required="false" />
    <queries>
        <intent><action android:name="android.media.action.IMAGE_CAPTURE" /></intent>
    </queries>
</manifest>""")
thay(man, 'android:allowBackup="true"', 'android:allowBackup="false"')
# Giao diện giữ chiều dọc; ảnh và dấu tự xoay theo cảm biến hướng cầm máy
thay(man, 'android:launchMode="singleTask"', 'android:launchMode="singleTask"\n            android:screenOrientation="portrait"')
# Android 9 trở xuống cần chế độ này để ghi vào thư mục Pictures; bản mới bỏ qua
thay(man, "<application", '<application\n        android:requestLegacyExternalStorage="true"')

g = A / "app/build.gradle"; s = g.read_text(encoding="utf-8")
s, n = re.subn(r"versionCode \d+", f"versionCode {max(B, 1)}", s); s, m = re.subn(r'versionName "[^"]*"', f'versionName "1.0.{B}"', s); assert n == m == 1
g.write_text(s, encoding="utf-8")

src = Image.open(G / "icon-512.png").convert("RGBA"); R = M / "res"
for d, n in dict(mdpi=48, hdpi=72, xhdpi=96, xxhdpi=144, xxxhdpi=192).items():
    f = R / f"mipmap-{d}"; f.mkdir(exist_ok=True)
    for t in ("ic_launcher", "ic_launcher_round"): src.resize((n, n), Image.LANCZOS).save(f / f"{t}.png")
    k = n * 108 // 48; c = Image.new("RGBA", (k, k)); q = int(k * .72); c.alpha_composite(src.resize((q, q), Image.LANCZOS), ((k - q) // 2,) * 2); c.save(f / "ic_launcher_foreground.png")
    (f / "ic_launcher_background.png").unlink(missing_ok=True)
x = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/nen_bieu_tuong"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>\n'
(R / "mipmap-anydpi-v26").mkdir(exist_ok=True)
for t in ("ic_launcher", "ic_launcher_round"): (R / f"mipmap-anydpi-v26/{t}.xml").write_text(x)
(R / "values/nen_bieu_tuong.xml").write_text('<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="nen_bieu_tuong">#D4291C</color></resources>\n')
for f in R.glob("drawable*/splash.png"):
    z = Image.open(f).size; c = Image.new("RGB", z, "#241212"); q = min(z) // 4; l = src.resize((q, q), Image.LANCZOS); c.paste(l, ((z[0] - q) // 2, (z[1] - q) // 2), l); c.save(f)
print("Đã dựng dự án Android", B, K, "bản thử" if THU else "")
