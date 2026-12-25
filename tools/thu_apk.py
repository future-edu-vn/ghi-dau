"""Cài bản thử vào máy ảo và bấm thật qua cổng gỡ lỗi của WebView. Hỏng một bước là báo lỗi."""
import base64, json, os, pathlib, re, subprocess, sys, time, urllib.request
import websocket

P = "vn.ghidau.app"; A = pathlib.Path("anh"); A.mkdir(exist_ok=True); loi = []
adb = lambda *a, **k: subprocess.run(["adb", *a], capture_output=True, text=True, timeout=k.get("t", 120)).stdout
anh = lambda n: (A / f"{n}.png").write_bytes(subprocess.run(["adb", "exec-out", "screencap", "-p"], capture_output=True, timeout=60).stdout)

print(adb("install", "-r", "-g", "GhiDau-thu.apk", t=300))
adb("emu", "geo", "fix", "107.98472", "21.53389"); adb("logcat", "-b", "all", "-c")

def mo_lai(n=15):
    """Mở mới app nhiều lần; đếm số lần tiến trình tự chết trong lúc camera và vị trí khởi động."""
    chet = 0
    for i in range(n):
        adb("shell", "am", "force-stop", P)
        if i == n // 2: adb("shell", "pm", "clear", P); [adb("shell", "pm", "grant", P, "android.permission." + q) for q in ("CAMERA", "RECORD_AUDIO", "ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION")]
        adb("shell", "am", "start", "-W", "-n", f"{P}/.MainActivity"); a = adb("shell", "pidof", P).strip()
        time.sleep(7)
        if not a or adb("shell", "pidof", P).strip() != a: chet += 1; print("VĂNG ở lần mở", i + 1)
    if chet: print("\n".join("VET " + x[:220] for x in adb("logcat", "-b", "crash", "-d", t=60).splitlines()[:110])); loi.append(f"văng {chet}/{n} lần mở")
    else: print("ĐẠT  mở app", n, "lần không văng")
# Vài phút đầu, dịch vụ Google trên máy ảo tự cập nhật và làm văng mọi WebView, kể cả trang trắng (đã đối chứng 23/12/2026)
time.sleep(200)
mo_lai()
adb("shell", "am", "start", "-W", "-n", f"{P}/.MainActivity"); time.sleep(12)
adb("emu", "geo", "fix", "107.98472", "21.53389"); time.sleep(6); anh("1-mo")

CO_Y = None   # kết quả kiểm tra văng, chốt trước khi bài thử cố ý làm văng app
def chot():
    global CO_Y; log = adb("logcat", "-d", t=60); CO_Y = bool(re.search(rf"FATAL EXCEPTION.*\n.*Process: {P}", log) or re.search(rf"Fatal signal.*\n?.*{P}", log) or f"ANR in {P}" in log)

def ket_thuc(ma):
    print("\n".join("VET " + x[:220] for x in adb("logcat", "-b", "crash", "-d", t=60).splitlines() if "crashpad" not in x))
    log = adb("logcat", "-d", t=60); (A / "logcat.txt").write_text(log, encoding="utf-8")
    van = CO_Y is None and re.search(rf"FATAL EXCEPTION.*\n.*Process: {P}", log) or CO_Y is None and f"ANR in {P}" in log or CO_Y
    if van: loi.append("ứng dụng văng hoặc treo")
    if loi:
        for d in adb("shell", "dumpsys", "activity", "exit-info", P).splitlines()[:60]: print("LYDO", d[:300])
        for d in [x for x in log.splitlines() if re.search(r"FATAL|AndroidRuntime|DEBUG   |lowmemorykiller|lmkd|am_kill|Killing|has died|Render process|libc    |chromium|OutOfMemory|renderer|WebViewGoogle|" + re.escape(P), x) and "crashrecovery" not in x][-140:]: print("NHATKY", d[:260])
    import io
    from PIL import Image
    o = [Image.open(f).convert("RGB") for f in sorted(A.glob("*.png")) if f.stat().st_size > 1000]
    if o:
        k = [i.resize((300, i.height * 300 // i.width)) for i in o]
        c = Image.new("RGB", (310 * len(k), max(i.height for i in k))); [c.paste(i, (310 * n, 0)) for n, i in enumerate(k)]
        b = io.BytesIO(); c.save(b, "JPEG", quality=62); b = base64.b64encode(b.getvalue()).decode()
        for n in range(0, len(b), 4000): print("ANHNHO", b[n:n + 4000])
    print("KẾT QUẢ:", "HỎNG " + ", ".join(loi) if loi else "ĐẠT HẾT"); sys.stdout.flush()
    # Phát lại để cuối cùng và chỉ ghi nhận: phát video có thể làm sập chính máy ảo, không liên quan tới app
    if not loi and not ma:
        try: js("window.E=i=>document.getElementById(i);window.D=t=>new Promise(r=>setTimeout(r,t));window.C=async(f,n,t=60000)=>{const e=Date.now()+t;while(Date.now()<e){if(await f())return true;await D(250)}throw new Error('Hết giờ: '+n)};window.X=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());return 1"); print("PHÁT LẠI  được |", phat(), flush=True)
        except Exception as e: print("PHÁT LẠI  không |", str(e)[:200], "| máy ảo còn sống:", "device" in adb("get-state", t=20), flush=True)
    os._exit(1 if loi or ma else 0)

def bat(loai, e, tb):
    import traceback; traceback.print_exception(loai, e, tb); loi.append("bài thử dừng giữa chừng"); ket_thuc(1)
sys.excepthook = bat
def noi():
    for _ in range(30):
        m = re.search(r"@(webview_devtools_remote_\d+)", adb("shell", "cat", "/proc/net/unix"))
        if m:
            adb("forward", "tcp:9333", f"localabstract:{m[1]}")
            try:
                t = [x for x in json.load(urllib.request.urlopen("http://127.0.0.1:9333/json", timeout=10)) if x["type"] == "page"]
                if t: return websocket.create_connection(t[0]["webSocketDebuggerUrl"], timeout=240, suppress_origin=True)
            except OSError: pass
        time.sleep(2)
    raise RuntimeError("Không nối được WebView, pid=" + adb("shell", "pidof", P))

ws = noi(); so = 0
def js(ma, t=180):
    global so; so += 1; n = so
    ws.send(json.dumps({"id": n, "method": "Runtime.evaluate", "params": {"expression": f"(async()=>{{{ma}}})()", "awaitPromise": True, "returnByValue": True, "userGesture": True, "timeout": t * 1000}}))
    while True:
        r = json.loads(ws.recv())
        if r.get("id") == n:
            r = r["result"]
            if "exceptionDetails" in r: raise RuntimeError(r["exceptionDetails"].get("exception", {}).get("description", "lỗi JS"))
            return r["result"].get("value")

def buoc(ten, f):
    try:
        v = f(); print("ĐẠT ", ten, "|", v)
    except Exception as e:
        loi.append(ten); print("HỎNG", ten, "|", str(e)[:400])
        try: anh("hong-" + re.sub(r"\W+", "-", ten))
        except Exception: pass

js("""window.E=i=>document.getElementById(i);window.D=t=>new Promise(r=>setTimeout(r,t));
window.C=async(f,n,t=60000)=>{const e=Date.now()+t;while(Date.now()<e){if(await f())return true;await D(250)}throw new Error('Hết giờ: '+n)};
localStorage.setItem("ghidau.huongdan","1");E("lang").value="vi";E("lang").dispatchEvent(new Event("change"));window.X=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());return 1""")

def tep(): return adb("shell", "ls", "-R", "/sdcard/Pictures/GhiDau", "/sdcard/Download/GhiDau")
def co(mau, n=1):
    for _ in range(20):
        if len(re.findall(mau, tep())) >= n: return re.findall(mau, tep())
        time.sleep(1)
    raise RuntimeError("Không thấy tệp trong máy:\n" + tep())

buoc("cầu nối Android", lambda: js("if(!window.NAT)throw new Error('Không có NAT');return NAT.info.build"))
buoc("trang chủ khi mở app", lambda: js("if(E('home').hidden||GD.x.stream||!E('hD').textContent.trim())throw new Error('Không ở trang chủ hoặc camera đang bật');return document.querySelectorAll('.hg button').length+' chức năng'"))
js("E('hShot').click();return 1")
buoc("camera tự mở", lambda: js("await C(()=>E('video').videoWidth>0&&!E('video').hidden,'camera');return E('video').videoWidth+'x'+E('video').videoHeight"))
buoc("màu nền, chữ đọc được", lambda: js("""const bad=[];for(const d of document.querySelectorAll('dialog')){d.showModal();const c=getComputedStyle(d),m=c.backgroundColor.match(/[\\d.]+/g).map(Number),t=c.color.match(/[\\d.]+/g).map(Number),l=x=>.3*x[0]+.59*x[1]+.11*x[2];if(m[3]===0||Math.abs(l(m)-l(t))<120)bad.push(d.id+' '+c.backgroundColor+' '+c.color);d.close()}if(bad.length)throw new Error(bad.join('; '));for(const i of ['toast','cover'])if(E(i).offsetHeight)throw new Error(i+' hiện sẵn');return navigator.userAgent.match(/Chrome\\/\\d+/)[0]"""))
buoc("vị trí", lambda: js("await C(()=>E('gps').classList.contains('on'),'gps',40000);await D(4000);const l=GD.luc();if(l.z!=='Asia/Ho_Chi_Minh')throw new Error('múi giờ '+l.z);return (l.dc||'(máy ảo không trả địa chỉ)')+' | '+l.z"))
buoc("chụp và tự lưu", lambda: js("const n=document.querySelectorAll('#grid button').length;E('shot').click();await C(()=>document.querySelectorAll('#grid button').length===n+1,'vào album');await D(2500);if(document.querySelector('dialog[open]')||E('video').hidden)throw new Error('Không quay lại chụp');E('album').click();document.querySelector('#grid button').click();await C(()=>E('pv').naturalWidth>500&&E('pv').getBoundingClientRect().height>100,'ảnh trong màn hình xem');await D(500);return E('vT').textContent") + " " + str(co(r"GhiDau_\d{8}_\d{6}[^\s]*\.jpg"))); anh("2-chup")
def mot_anh():
    co_cu = adb("shell", "stat", "-c", "%s", "/sdcard/Pictures/GhiDau/*.jpg").split()
    js("E('vNote').value='Thử ghi chú';E('vNote').dispatchEvent(new Event('change'));await D(5000);X();return 1")
    t = [x for x in tep().splitlines() if x.endswith(".jpg")]; moi = adb("shell", "stat", "-c", "%s", "/sdcard/Pictures/GhiDau/*.jpg").split()
    if len(t) != 1 or co_cu == moi: raise RuntimeError(f"{t} {co_cu} {moi}")
    return f"{t[0]}: {co_cu[0]} -> {moi[0]} byte"
buoc("sửa ghi chú ghi đè đúng ảnh", mot_anh)
def don_tai():
    pid = lambda: adb("shell", "pidof", P).strip()
    a = pid(); n = 8
    for i in range(n):
        js(f"const n=document.querySelectorAll('#grid button').length;E('shot').click();await C(()=>document.querySelectorAll('#grid button').length===n+1,'chụp {i}');await D(300);E('album').click();document.querySelector('#grid button').click();E('vNote').value='Ghi chú {i}';E('vNote').dispatchEvent(new Event('change'));await D(1200);X();await D(300);return 1")
    time.sleep(4); t = [x for x in tep().splitlines() if x.endswith(".jpg")]; ram = re.search(r"TOTAL PSS:\s+(\d+)", adb("shell", "dumpsys", "meminfo", P))
    if pid() != a or len(t) != n + 1: raise RuntimeError(f"pid {a} -> {pid()}, {len(t)} ảnh")
    return f"{n} lần chụp và sửa, {len(t)} ảnh, bộ nhớ {int(ram[1]) // 1024 if ram else '?'} MB"
buoc("chụp và sửa liên tục", don_tai)
buoc("hỏi lưu, bỏ ảnh, nhớ lựa chọn", lambda: js("""X();const N=()=>document.querySelectorAll('#grid button').length,n=N();E('set').click();document.querySelectorAll('#after button')[1].click();E('dSet').close();
E('shot').click();await C(()=>E('dAsk').open,'hỏi');if(E('frz').hidden)throw new Error('Ảnh không đứng yên');E('askN').click();await C(()=>N()===n&&!E('dAsk').open,'bỏ ảnh');await D(500);
E('shot').click();await C(()=>E('dAsk').open,'hỏi 2');E('askR').checked=true;E('askA').click();await D(900);if(N()!==n+1||GD.st.after!=='app')throw new Error('Không nhớ');
E('set').click();document.querySelectorAll('#after button')[0].click();E('dSet').close();return 'đạt'"""))
def ma_xac_thuc():
    """Khóa thật trong AndroidKeyStore. Máy ảo không có chip bảo mật nên phải ra 'chưa bị sửa, có lưu ý'."""
    v = js("""X();E('album').click();document.querySelector('#grid button').click();await C(()=>E('pv').naturalWidth>500,'ảnh');await D(500);const f=await(await fetch(E('pv').src)).blob(),r=await XT.kiem(f);if(r.kq!=='vua'||!r.w.includes('phanmem')&&!r.w.includes('khacban'))throw new Error(JSON.stringify(r).slice(0,300));
const u=new Uint8Array(await f.arrayBuffer());u[u.length-3000]^=1;if((await XT.kiem(new Blob([u]))).kq!=='sua')throw new Error('không nhận ra ảnh bị sửa');const t=performance.now(),k=await NAT.ky('thử');X();return `${r.d.ma}, lưu ý: ${r.w.join()}, ${k.cc.length} chứng thư, ký ${Math.round(performance.now()-t)} ms`""")
    import tempfile; ten = [x for x in adb("shell", "ls", "-t", "/sdcard/Pictures/GhiDau").split() if x.endswith(".jpg")][0]; d = tempfile.mkdtemp(); adb("pull", f"/sdcard/Pictures/GhiDau/{ten}", d + "/a.jpg")
    if b"GHIDAU1" not in pathlib.Path(d + "/a.jpg").read_bytes(): raise RuntimeError("tệp trong thư viện không có mã")
    return v
buoc("mã xác thực ảnh", ma_xac_thuc)

def mp4(tep):
    """Đọc tệp MP4: bộ nén hình, tiếng, số mẫu, thời lượng."""
    import struct; b = pathlib.Path(tep).read_bytes(); u = lambda o: struct.unpack(">I", b[o:o + 4])[0]
    m = b.rindex(b"mvhd"); v1 = b[m + 4] == 1; ts = u(m + (24 if v1 else 16)); dai = (struct.unpack(">Q", b[m + 28:m + 36])[0] if v1 else u(m + 20)) / ts
    return {"hinh": b"avc1" in b, "tieng": "AAC" if b"mp4a" in b else "Opus" if b"Opus" in b else "không", "mau": [u(x.start() + 12) for x in re.finditer(b"stsz", b)], "dai": round(dai, 1), "kb": len(b) // 1024, "ma": b"GhiDauMaXacThuc1" in b}

def quay(tieng):
    """Quay thật bằng bộ nén của máy, kéo tệp từ thư viện về đọc cấu trúc."""
    import tempfile
    js("X();GD.st.oMic=" + ("true" if tieng else "false") + ";if(!E('app').classList.contains('vid')){E('mV').click();await D(4000)}window.__n=document.querySelectorAll('#grid button').length;const tt=()=>JSON.stringify({cam:!!GD.x.stream,rong:GD.x.V.videoWidth,che:E('app').className,bao:E('toast').textContent});const t0=tt();E('shot').click();try{await C(()=>E('app').classList.contains('quay'),'',30000)}catch{throw new Error('Không bắt đầu quay. Trước: '+t0+' Sau: '+tt())};return 1")
    print("     đang quay", "có tiếng" if tieng else "không tiếng", flush=True); time.sleep(8)
    js("E('shot').click();await C(()=>document.querySelectorAll('#grid button').length===__n+1,'lưu video: '+E('toast').textContent,60000);await D(1000);return 1")
    ten = [x for x in adb("shell", "ls", "-t", "/sdcard/Movies/GhiDau").split() if x.endswith(".mp4")][0]; d = tempfile.mkdtemp(); adb("pull", f"/sdcard/Movies/GhiDau/{ten}", d + "/a.mp4"); r = mp4(d + "/a.mp4"); (A / f"video-{int(tieng)}.mp4").write_bytes(pathlib.Path(d + "/a.mp4").read_bytes())
    if not r["hinh"] or not r["ma"] or r["dai"] < 5 or r["mau"][0] < 20 or tieng and r["tieng"] != "AAC": raise RuntimeError(f"{r} {js('return localStorage.getItem(`ghidau.loi`)')}")
    kq = js("""const f=await(await fetch(NAT.nguon(await new Promise(ok=>{const q=indexedDB.open('ghidau',1);q.onsuccess=()=>{const g=q.result.transaction('p').objectStore('p').getAll();g.onsuccess=()=>ok(g.result.sort((a,b)=>b.id-a.id)[0].uri)}})))).blob();const r=await XT.kiem(f);return r.kq+' '+(r.w||[]).join()""")
    if not kq.startswith("vua"): raise RuntimeError(kq)
    return f"{ten} {r}, kiểm: {kq}"
def phat():
    """Phát trong màn hình xem của app. In từng bước để biết sập ở đâu."""
    bo = os.environ.get("LUOT") == "1"
    print("     mở màn hình xem,", "bỏ thanh điều khiển" if bo else "có thanh điều khiển", flush=True)
    js("X();const v=E('vv');v.controls=%s;E('album').click();document.querySelector('#grid button').click();await C(()=>v.duration>1,'mở video',20000);return 1" % ("false" if bo else "true")); print("     đã mở", flush=True); time.sleep(2)
    js("E('vv').muted=true;await E('vv').play();return 1"); print("     đang phát", flush=True); time.sleep(2)
    v = js("const v=E('vv');v.pause();return [v.videoWidth,v.videoHeight,v.duration.toFixed(1),v.currentTime.toFixed(1)].join()"); print("     đã dừng", v, flush=True); time.sleep(2); adb("get-state", t=20); return v
def giai_ma(n):
    """Giải mã toàn bộ tệp bằng ffmpeg trên máy chủ thử, độc lập với Android."""
    f = str(A / f"video-{n}.mp4"); e = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "null", "-"], capture_output=True, text=True).stderr; e = "\n".join(l for l in e.splitlines() if "monotonically" not in l)   # nhịp khung không đều, ffmpeg làm tròn khi xuất
    o = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,profile,width,height,sample_rate,channels,duration,start_time", "-of", "compact=p=0:nk=1", f], capture_output=True, text=True).stdout.replace("\n", " ; ")
    if e or not o: raise RuntimeError(e[:300] or "không đọc được")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "4", "-i", f, "-frames:v", "1", "-vf", "scale=360:-1", str(A / f"8c-khung{n}.png")]); return o

def gio_gian():
    """Chỉnh đồng hồ máy nhanh 3 ngày và đổi múi giờ. Ảnh vẫn phải ghi giờ thật, múi giờ nơi chụp."""
    n = js("await C(async()=>(await NAT.gio()).tin>0,'giờ chuẩn',90000);return (await NAT.gio()).nguon")
    adb("shell", "settings", "put", "global", "auto_time", "0"); adb("shell", "settings", "put", "global", "auto_time_zone", "0")
    adb("shell", "cmd", "alarm", "set-timezone", "Asia/Tokyo"); r = adb("shell", "cmd", "alarm", "set-time", str(int((time.time() + 3 * 86400) * 1000)))
    time.sleep(3)
    try:
        v = json.loads(js("""X();const g=await NAT.gio();const n=document.querySelectorAll('#grid button').length;E('shot').click();await C(()=>document.querySelectorAll('#grid button').length===n+1,'chụp');await D(2500);const l=GD.luc();E('album').click();document.querySelector('#grid button').click();return JSON.stringify({he:g.he,tin:g.tin,t:+l.t,z:l.z,xt:l.xt,ten:E('vT').textContent})"""))
        anh("4b-giogian"); that = time.time() * 1000
        if v["he"] - that < 2 * 86400e3: return f"máy ảo không cho chỉnh giờ ({r.strip()[:60]}), nguồn {n}"
        if abs(v["tin"] - that) > 60000 or abs(v["t"] - that) > 60000 or v["z"] != "Asia/Ho_Chi_Minh" or not v["xt"]: raise RuntimeError(json.dumps(v))
        dung = time.strftime("%d/%m/%Y", time.gmtime(that / 1000 + 7 * 3600))
        if dung not in v["ten"]: raise RuntimeError(f"ảnh ghi {v['ten']}, ngày thật {dung}")
        return f"đồng hồ máy nhanh {(v['he'] - that) / 86400e3:.1f} ngày, ảnh ghi {v['ten']}, nguồn {n}"
    finally:
        adb("shell", "cmd", "alarm", "set-time", str(int(time.time() * 1000))); adb("shell", "cmd", "alarm", "set-timezone", "Asia/Ho_Chi_Minh"); time.sleep(2)

def vi_tri_gia():
    adb("shell", "appops", "set", "com.android.shell", "android:mock_location", "allow")
    o = adb("shell", "cmd", "location", "providers", "add-test-provider", "gps"); adb("shell", "cmd", "location", "providers", "set-test-provider-enabled", "gps", "true")
    try:
        for _ in range(4): o += adb("shell", "cmd", "location", "providers", "set-test-provider-location", "gps", "--location", "10.77,106.70"); time.sleep(2)
        return js("X();await C(()=>GD.luc().gia,'nhận ra vị trí giả',15000);const l=GD.luc();if(l.gps||l.dc)throw new Error('vẫn ghi vị trí');return 'không ghi vị trí giả'")
    except Exception as e: raise RuntimeError(f"{e} | {o[:200]}")
    finally: anh("4c-vitrigia"); adb("shell", "cmd", "location", "providers", "remove-test-provider", "gps"); time.sleep(3)
buoc("chỉnh giờ máy, đổi múi giờ", gio_gian); buoc("vị trí giả lập", vi_tri_gia)
buoc("chia sẻ nhiều ảnh", lambda: js("X();E('album').click();E('aSel').click();const b=document.querySelectorAll('#grid button');b[0].click();b[1].click();E('aSh').click();await D(3000);if(E('toast').textContent===GD.tr('fail'))throw new Error('hỏng');X();return 'đã mở bảng chia sẻ'")); time.sleep(1); anh("4d-chiase"); adb("shell", "input", "keyevent", "4"); time.sleep(2)
buoc("nút Quay lại đóng bảng", lambda: (js("E('set').click();return 1"), adb("shell", "input", "keyevent", "4"), time.sleep(1.5), js("if(E('dSet').open)throw new Error('còn mở');return 'đã đóng'"))[-1])
buoc("báo cáo PDF", lambda: (js("E('album').click();E('rep').click();E('rAll').click();E('rGo').click();await C(()=>E('dPdf').open,'pdf');E('pSave').click();await D(2500);return 1"), co(r"GhiDau_BaoCao[^\s]*\.pdf"))[1]); anh("3-baocao")
buoc("chia sẻ", lambda: (js("E('pShare').click();await D(3000);return 1"), "Chooser" in adb("shell", "dumpsys", "activity", "activities") or (_ for _ in ()).throw(RuntimeError("Không mở bảng chia sẻ")))[1]); anh("4-chiase")
adb("shell", "input", "keyevent", "4"); time.sleep(2)
buoc("in", lambda: (js("E('pPrint').click();await D(4000);return 1"), "printspooler" in adb("shell", "dumpsys", "activity", "activities") or (_ for _ in ()).throw(RuntimeError("Không mở bảng in")))[1]); anh("5-in")
adb("shell", "input", "keyevent", "4"); time.sleep(2)
mau = """const c=document.createElement('canvas');c.width=1200;c.height=1600;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1200,1600);x.fillStyle='#111';x.font='600 54px "Be Vietnam Pro"';['Biên bản kiểm tra','Địa điểm: Quảng Ninh','Có 3 vị trí cần thay'].forEach((t,i)=>x.fillText(t,100,300+i*140));
const f=new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.9))],'m.jpg',{type:'image/jpeg'}),dt=new DataTransfer();dt.items.add(f);"""
def giong(t):
    # Đọc chữ có thể sai vài dấu; dưới 90% mới coi là hỏng
    import difflib
    d = difflib.SequenceMatcher(None, t.strip(" /"), "Biên bản kiểm tra / Địa điểm: Quảng Ninh / Có 3 vị trí cần thay").ratio()
    if d < .9: raise RuntimeError(f"{d:.0%} {t}")
    return f"giống {d:.0%}: {t}"
SAU = "const T=()=>E('cV').srcObject?.getVideoTracks()[0]?.getSettings().facingMode;"
def quet():
    r = js("X();const R=()=>!E('cover').offsetHeight;" + SAU + """localStorage.setItem('ghidau.quet','0');E('flip').click();await D(3000);E('toolsB').click();document.querySelector('.tl button').click();await C(()=>E('dCam').open&&!E('cS').disabled,'camera quét',20000);await D(1500);if(T()&&T()!=='environment')throw new Error('Không phải camera sau: '+T());const m=T();
E('cM').children[1].click();for(let i=0;i<3;i++){await C(()=>!E('cS').disabled,'nút chụp');E('cS').click();await D(120)}await D(300);const n=E('cE').textContent;E('cE').click();await C(()=>document.querySelectorAll('#pgs img').length===3&&R(),'3 trang '+n,40000);await D(500);
document.querySelector('#pgs button').click();await D(2500);const w=E('pp').width,t=performance.now();E('pRot').click();await C(()=>E('pp').width!==w,'xoay',5000);const x=Math.round(performance.now()-t);await D(800);E('dPage').close();E('dExp').click();E('eName').value='QuetLoat';const u=performance.now();E('ePdf').click();await C(()=>R()&&performance.now()-u>300,'lưu',30000);await D(2500);return 'camera '+(m||'?')+', 3 trang, xoay '+x+' ms'""")
    co(r"QuetLoat\.pdf"); return r
buoc("quét hàng loạt, camera sau, xoay", quet); anh("6a-quet"); js("X();return 1"); time.sleep(3)
def ra_vao():
    """Vào ra màn hình chụp nhiều lần: về trang chủ thì camera phải tắt, nút Quay lại không thoát app."""
    r = js("X();for(let i=0;i<8;i++){E('veNha').click();await D(i*60);E('hShot').click();await D(i*120)}await C(()=>GD.x.stream&&!E('video').hidden,'camera mở lại',30000);E('veNha').click();await D(2500);if(GD.x.stream||E('home').hidden)throw new Error('camera còn bật');E('hShot').click();await C(()=>GD.x.stream,'camera',30000);await D(1500);return '8 lần'")
    a = adb("shell", "pidof", P); adb("shell", "input", "keyevent", "4"); time.sleep(3)
    js("if(E('home').hidden||GD.x.stream)throw new Error('Quay lại không về trang chủ');return 1"); anh("6b-trangchu"); js("E('hShot').click();await C(()=>GD.x.stream,'camera',30000);await D(1500);return 1")
    if adb("shell", "pidof", P) != a: raise RuntimeError("app khởi động lại")
    return r + ", nút Quay lại về trang chủ"
buoc("vào ra trang chủ", ra_vao)
def dong_nhanh():
    """Chụp ảnh tĩnh rồi đóng camera ngay, lặp nhiều lần: từng làm văng app vì WebView còn dựng lại khung ngắm."""
    return js("X();let n=0,tinh=0;const goc=ImageCapture.prototype.takePhoto;ImageCapture.prototype.takePhoto=function(...a){tinh++;return goc.apply(this,a)};" + SAU + """for(let i=0;i<8;i++){E('toolsB').click();document.querySelector('.tl button').click();await C(()=>E('dCam').open&&!E('cS').disabled&&E('cV').videoWidth,'camera quét lần '+i,25000);await D(400);E('cM').children[1].click();E('cS').click();await C(()=>!E('cS').disabled,'chụp lần '+i,15000);await D(i*40);E('dCam').close();X();n++;await D(1500);X()}ImageCapture.prototype.takePhoto=goc;return n+' lần, '+tinh+' ảnh tĩnh'""")
buoc("chụp tĩnh rồi đóng camera ngay", dong_nhanh); js("X();return 1"); time.sleep(3)
buoc("đọc chữ tiếng Việt", lambda: giong(js("X();E('toolsB').click();HTMLInputElement.prototype.click=()=>{};document.querySelectorAll('.tl button')[2].click();" + mau + "E('fShot').files=dt.files;E('fShot').dispatchEvent(new Event('change'));await C(()=>E('dCrop').open,'cắt',30000);await D(1500);E('cOk').click();await C(()=>E('dOcr').open,'ocr',30000);await D(1500);E('oL').value='vi';E('oGo').click();await C(()=>E('ot').value,'đọc chữ',150000);return E('ot').value.replace(/\\n+/g,' / ')"))); anh("6-docchu"); js("X();E('toolsB').click();return 1"); time.sleep(1.5); anh("7-congcu"); js("X();E('edit').click();E('styB').click();return 1"); time.sleep(1.5); anh("8-kieuchu"); js("X();E('toolsB').click();E('dTools').close();E('dDoc').showModal();return 1")
buoc("xuất PDF có mật khẩu", lambda: (js("E('dOcr').close();E('dExp').click();E('eName').value='ThuKhoa';E('ePass').value='abc123';E('ePdf').click();await D(9000);X();return 1"), co(r"ThuKhoa\.pdf"))[1])

def bao_loi():
    global ws
    # Thay hàm gửi mạng bằng bản giả: bài thử không gửi gì lên bảng log thật
    GIA = "window.G=[];window.F0=window.F0||fetch;window.fetch=async(u,o)=>{if(String(u).includes('script.google.com')){G.push(o.body);return new Response(window.TL||'ok')}return F0(u,o)};"
    js("X();localStorage.removeItem('ghidau.baoloi');localStorage.removeItem('ghidau.loi');" + GIA + "NAT.bao('handled','thu',new TypeError('Lỗi ở 21.53389, a@b.com, '+(GD.st.place||'x')));setTimeout(()=>{throw new Error('Lỗi thử')},0);await C(()=>NAT.coLoi()===2,'ghi lỗi');await NAT.gui();if(G.length)throw new Error('Gửi khi chưa đồng ý');return 1")
    js("NAT.dongY(true);await C(()=>!NAT.coLoi(),'gửi');const s=G.join();if(/21\\.533|a@b|Móng|Liên Khu/.test(s))throw new Error('Lộ dữ liệu: '+s);const o=JSON.parse(G[0]);if(o.app!=='ghidau'||!/^[0-9a-f]{12}$/.test(o.fingerprint)||!/^1\\.0\\.\\d+$/.test(o.version))throw new Error(G[0]);window.TL='qua nhieu';NAT.bao('handled','thu2',new TypeError('b'));await C(()=>NAT.coLoi()===1,'ghi');await NAT.gui();if(NAT.coLoi()!==1)throw new Error('Xóa khi máy chủ chưa nhận');NAT.dongY(false);if(NAT.coLoi())throw new Error('Không xóa khi từ chối');localStorage.removeItem('ghidau.baoloi');return 1")
    return "ẩn dữ liệu, chỉ xóa khi máy chủ đã nhận, từ chối thì xóa"

DS = "const D=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<40&&!document.getElementById('dLoi')?.open;i++)await D(500);return JSON.stringify([document.getElementById('dLoi').open,JSON.parse(localStorage.getItem('ghidau.loi')||'[]').map(x=>[x.type,x.where,x.detail.slice(0,160)])])"

def chet_hien_thi():
    """Tiến trình hiển thị của WebView chết: app phải sống và tự dựng lại màn hình."""
    global ws
    a = adb("shell", "pidof", P).strip(); r = adb("shell", "ps", "-A", "-o", "PID,NAME").splitlines()
    con = [x.split()[0] for x in r if "webview:sandboxed_process" in x]
    if not con: raise RuntimeError("Không thấy tiến trình hiển thị")
    adb("shell", "am", "crash", con[-1]); time.sleep(10)
    if adb("shell", "pidof", P).strip() != a: raise RuntimeError("App bị tắt theo")
    ws = noi(); r = js(DS)
    if '"webview"' not in r or not r.startswith("[true"): raise RuntimeError(r)
    js("NAT.dongY(false);localStorage.removeItem('ghidau.baoloi');document.getElementById('dLoi').close();return 1"); return r

def vang_android():
    global ws
    adb("shell", "am", "crash", adb("shell", "pidof", P).strip()); time.sleep(4)
    adb("shell", "am", "force-stop", P); adb("shell", "am", "start", "-W", "-n", f"{P}/.MainActivity"); time.sleep(9)
    ws = noi(); r = js(DS)
    if not r.startswith("[true") or '"android"' not in r or "at " not in r: raise RuntimeError(r)
    return r

print("     bộ nén:", js("""const o=[];for(const c of['avc1.640028','avc1.42e028','avc1.42001f'])o.push(c+':'+(typeof VideoEncoder!=='undefined'&&(await VideoEncoder.isConfigSupported({codec:c,width:720,height:960,bitrate:4e6}).catch(()=>({}))).supported));return o.join(' ')"""), flush=True)
buoc("quay video không tiếng", lambda: quay(False)); buoc("quay video có tiếng", lambda: quay(True)); buoc("ffmpeg đọc video không tiếng", lambda: giai_ma(0)); buoc("ffmpeg đọc video có tiếng", lambda: giai_ma(1)); js("X();E('mA').click();await D(2500);return 1")
buoc("báo lỗi: đồng ý và che dữ liệu", bao_loi)
chot()
buoc("tự dựng lại khi WebView chết", chet_hien_thi)
buoc("nhớ vị trí lỗi khi app văng", vang_android); anh("9-baoloi")
ket_thuc(0)
