"""Dựng dự án iPhone: chép web, tạo dự án Capacitor, nối phần Swift, quyền, biểu tượng, số bản.
Biến môi trường: BUILD (số bản), THU=1 cho bản thử trên máy ảo (kèm kịch bản tự bấm)."""
import json, os, pathlib, plistlib, re, shutil, subprocess
from PIL import Image

H = pathlib.Path(__file__).parent; G = H.parent
B = int(os.environ.get("BUILD") or 0); THU = os.environ.get("THU") == "1"
W = H / "www"; I = H / "ios/App"; A = I / "App"
run = lambda *a: subprocess.run(a, cwd=H, check=True)

def thay(f, a, b, n=1):
    s = f.read_text(encoding="utf-8"); assert s.count(a) >= n, f"{f.name}: không thấy {a!r}"
    f.write_text(s.replace(a, b), encoding="utf-8")

assert (G / "web/xacthuc.js").read_bytes() == (G / "docs/xacthuc.js").read_bytes(), "docs/xacthuc.js phải giống web/xacthuc.js"
shutil.rmtree(W, ignore_errors=True); shutil.copytree(G / "web", W)
thay(W / "index.html", '<script src="app.js"></script>', '<script src="apk-info.js"></script><script src="app.js"></script>' + ('<script src="thu.js"></script>' if THU else ""))
(W / "apk-info.js").write_text("window.APK_INFO=" + json.dumps({"build": B, "channel": "ipa"}) + ";\n")
if THU: shutil.copy(H / "thu.js", W / "thu.js")

shutil.rmtree(H / "ios", ignore_errors=True)
run("npx", "cap", "add", "ios")
d = A / "AppDelegate.swift"; d.write_text(d.read_text(encoding="utf-8") + (H / "GhiDau.swift").read_text(encoding="utf-8"), encoding="utf-8")
# Capacitor 8 tạo màn hình chính trong SceneDelegate, không lấy từ storyboard
thay(A / "SceneDelegate.swift", "rootViewController = CAPBridgeViewController()", "rootViewController = KhungChinh()")

p = A / "Info.plist"; x = plistlib.loads(p.read_bytes())
doc = ["UIInterfaceOrientationPortrait"]
x.update({
    "CFBundleDevelopmentRegion": "vi", "CFBundleLocalizations": ["vi", "en", "zh-Hans", "ko", "ja", "th", "id", "es"],
    # Giao diện giữ chiều dọc; ảnh và dấu tự xoay theo cảm biến
    "UISupportedInterfaceOrientations": doc, "UISupportedInterfaceOrientations~ipad": doc, "UIRequiresFullScreen": True, "UIRequiredDeviceCapabilities": ["arm64"],
    # PDF, Word đã lưu hiện trong ứng dụng Tệp > Trên iPhone > Ghi Dấu
    "UIFileSharingEnabled": True, "LSSupportsOpeningDocumentsInPlace": True, "ITSAppUsesNonExemptEncryption": False,
    "NSCameraUsageDescription": "Dùng để chụp ảnh, quay video và quét giấy tờ. / To take photos, record video and scan documents.",
    "NSMicrophoneUsageDescription": "Dùng để ghi tiếng khi quay video. / To record sound with video.",
    "NSLocationWhenInUseUsageDescription": "Dùng để ghi địa điểm lên ảnh, video. / To print the place on photos and videos.",
    "NSPhotoLibraryUsageDescription": "Dùng để lưu ảnh, video vào album Ghi Dấu và mở lại video đã quay. / To save photos and videos to an album and replay your videos.",
    "NSPhotoLibraryAddUsageDescription": "Dùng để lưu ảnh, video vào thư viện. / To save photos and videos to your library.",
})
p.write_bytes(plistlib.dumps(x))

j = I / "App.xcodeproj/project.pbxproj"
for a, b in ((r"IPHONEOS_DEPLOYMENT_TARGET = [\d.]+;", "IPHONEOS_DEPLOYMENT_TARGET = 16.4;"), (r"MARKETING_VERSION = [\d.]+;", f"MARKETING_VERSION = 1.0.{B};"), (r"CURRENT_PROJECT_VERSION = \d+;", f"CURRENT_PROJECT_VERSION = {max(B, 1)};")):
    s, n = re.subn(a, b, j.read_text(encoding="utf-8")); assert n >= 2, a; j.write_text(s, encoding="utf-8")

src = Image.open(G / "icon-512.png").convert("RGBA"); bt = Image.new("RGB", (1024, 1024), "#D4291C"); to = src.resize((1024, 1024), Image.LANCZOS); bt.paste(to, (0, 0), to)
bt.save(A / "Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png")
for f in (A / "Assets.xcassets/Splash.imageset").glob("*.png"):
    c = Image.new("RGB", (2732, 2732), "#241212"); l = src.resize((480, 480), Image.LANCZOS); c.paste(l, (1126, 1126), l); c.save(f)
if THU: thay(A / "capacitor.config.json", '"loggingBehavior": "none"', '"loggingBehavior": "debug"')
print("Đã dựng dự án iPhone", B, "bản thử" if THU else "")
