"""Cài bản thử vào máy ảo iPhone, chờ kịch bản ios-app/thu.js chạy xong, chụp màn hình, soi tệp đã lưu."""
import base64, glob, io, json, os, pathlib, subprocess, sys, time
P = "vn.ghidau.app"; R = pathlib.Path("anh-ios"); R.mkdir(exist_ok=True)
def sc(*a, kt=False, t=300):
    r = subprocess.run(["xcrun", "simctl", *a], capture_output=True, text=True, timeout=t)
    if kt and r.returncode: sys.exit(f"simctl {a}: {r.stderr}")
    return r.stdout
ds = json.loads(sc("list", "-j", "devices", "available"))["devices"]
may = [(k.split("iOS-")[-1], d) for k, l in ds.items() if "iOS" in k for d in l if d["name"].startswith("iPhone")]
may.sort(key=lambda x: [int(y) for y in x[0].split("-")]); ban = may[-1][0]; m = next(d for k, d in may if k == ban); U = m["udid"]
print("Máy ảo:", m["name"], "iOS", ban.replace("-", "."), flush=True)
sc("boot", U); sc("bootstatus", U, "-b", t=600)
sc("status_bar", U, "override", "--time", "09:41", "--batteryState", "charged", "--batteryLevel", "100")
sc("install", U, sys.argv[1], kt=True)
for q in ("photos", "location", "microphone"): print(q, sc("privacy", U, "grant", q, P).strip())
# simctl ghi quyền Ảnh theo kiểu cũ nên iOS 26 vẫn hỏi lại; đổi sang kiểu "toàn quyền"
tcc = pathlib.Path(os.path.expanduser(f"~/Library/Developer/CoreSimulator/Devices/{U}/data/Library/TCC/TCC.db"))
sql = lambda q: subprocess.run(["sqlite3", str(tcc), q], capture_output=True, text=True)
print("TCC", sql(f"select service,auth_value,auth_reason,auth_version from access where client='{P}'").stdout.split())
print("TCC", sql(f"update access set auth_value=2, auth_version=2 where client='{P}' and service='kTCCServicePhotos'").stderr or "đã đổi")
sc("location", U, "set", "21.533889,107.984722"); sc("spawn", U, "defaults", "write", "-g", "AppleLanguages", "-array", "vi")
nk = open(R / "nhat-ky.txt", "w"); subprocess.Popen(["xcrun", "simctl", "launch", "--console-pty", U, P, "-AppleLanguages", "(vi)", "-AppleLocale", "vi_VN"], stdout=nk, stderr=nk, stdin=subprocess.DEVNULL)
kho = pathlib.Path(sc("get_app_container", U, P, "data", kt=True).strip()); f = kho / "Library/Caches/ghidau/thu"; da = 0; t0 = time.time(); anh = []
def chup(ten):
    """Ảnh chỉ để xem lại. Máy ảo treo lệnh chụp thì thôi không chụp nữa, bài thử vẫn chạy."""
    global hetAnh
    if hetAnh: return
    o = R / (ten + ".png")
    try:
        sc("io", U, "screenshot", str(o), t=60)
        if o.exists(): anh.append(o)
    except subprocess.TimeoutExpired: hetAnh = True; print("Máy ảo không chụp được màn hình")
hetAnh = False
while time.time() - t0 < (1200 if f.exists() else 300):
    l = f.read_text(errors="replace").splitlines() if f.exists() else []
    for x in l[da:]:
        print(x, flush=True)
        if x.startswith("ANH "): time.sleep(1); chup(x[4:])
    da = max(da, len(l))
    if "XONG" in l: break
    time.sleep(.4)
else:
    chup("het-gio"); print("HỎNG không chạy hết kịch bản")
    print("Trong kho tạm:", [str(x) for x in (kho / "Library/Caches").rglob("*")][:30])
    print("\n".join(y[:400] for y in (R / "nhat-ky.txt").read_text(errors="replace").splitlines()[:120]))
# Đối chiếu giờ của app: đồng hồ máy thử lệch bao nhiêu so với máy chủ giờ, đo ngay sau khi app đo
import email.utils, urllib.error, urllib.request
for h in ("https://www.cloudflare.com/cdn-cgi/trace", "https://www.google.com/generate_204", "https://registry.npmjs.org/"):
    try:
        a = time.time(); 
        try: r = urllib.request.urlopen(urllib.request.Request(h, method="HEAD", headers={"User-Agent": "GhiDau-thu"}), timeout=10)
        except urllib.error.HTTPError as e: r = e
        b = time.time()
        print(f"Giờ {h} so với máy thử: {email.utils.parsedate_to_datetime(r.headers['Date']).timestamp() + .5 - (a + b) / 2:.1f} giây, đi về {b - a:.1f}, Age {r.headers.get('Age')}")
    except Exception as e: print("Giờ", h, e)
nk.flush(); dg = [y[:200] for y in (R / "nhat-ky.txt").read_text(errors="replace").splitlines()]
print("Lệnh gọi:", " ".join(y.split("GhiDau ")[1].split()[0] for y in dg if "To Native" in y and "GhiDau " in y and " gio " not in y)[-1500:])
print("\n".join(y for y in dg if "rror" in y or "warn" in y or "fail" in y)[-3000:])
l = f.read_text(errors="replace").splitlines() if f.exists() else []
print("Tệp đã lưu:", [str(x.relative_to(kho / "Documents")) for x in (kho / "Documents").rglob("*") if x.is_file()])
goc = pathlib.Path(os.path.expanduser(f"~/Library/Developer/CoreSimulator/Devices/{U}/data/Media/DCIM"))
for x in sorted(goc.rglob("*.*")):
    if x.suffix.lower() in (".mp4", ".mov"): print(x.name, x.stat().st_size, subprocess.run(["avmediainfo", str(x), "--brief"], capture_output=True, text=True).stdout.replace("\n", " ; ")[:900])
from PIL import Image
if anh:
    h = 620; ims = [Image.open(a).convert("RGB") for a in anh]; ims = [i.resize((i.width * h // i.height, h)) for i in ims]; c = Image.new("RGB", (sum(i.width + 10 for i in ims), h)); w = 0
    for i in ims: c.paste(i, (w, 0)); w += i.width + 10
    b = io.BytesIO(); c.save(b, "JPEG", quality=62); s = base64.b64encode(b.getvalue()).decode()
    for i in range(0, len(s), 4000): print("ANHNHO " + s[i:i + 4000])
sys.stdout.flush()
try: subprocess.run(["xcrun", "simctl", "shutdown", U], capture_output=True, timeout=60)
except subprocess.TimeoutExpired: subprocess.run(["killall", "-9", "Simulator", "com.apple.CoreSimulator.CoreSimulatorService"], capture_output=True)
hong = [x for x in l if x.startswith(("HỎNG", "LỖI TRANG"))] + ([] if "XONG" in l else ["chưa xong"])
print("KẾT QUẢ:", "ĐẠT HẾT" if not hong else f"HỎNG {len(hong)}"); sys.exit(1 if hong else 0)
