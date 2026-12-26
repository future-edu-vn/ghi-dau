
// ===== Ghi Dấu: phần riêng cho iPhone. dung.py nối tệp này vào AppDelegate.swift để khỏi sửa danh sách tệp của Xcode =====
import AVFoundation
import CoreLocation
import CoreMotion
import CryptoKit
import Network
import Photos


class KhungChinh: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(GhiDauPlugin())
    }
}

private struct Loi: LocalizedError {
    let chu: String
    init(_ c: String) { chu = c }
    var errorDescription: String? { chu }
}

/// Các việc trang web không tự làm được. Tên lệnh và dữ liệu trả về giống hệt bản Android (GhiDauPlugin.java).
@objc(GhiDauPlugin)
class GhiDauPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    let identifier = "GhiDauPlugin"
    let jsName = "GhiDau"
    let pluginMethods: [CAPPluginMethod] = [
        "write", "bam", "am", "sang", "save", "mo", "share", "shareN", "print", "geocode", "ky", "gio", "batVT", "loi",
    ].map { CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise) }

    private let io = DispatchQueue(label: "ghidau.io"), tieng = DispatchQueue(label: "ghidau.tieng"), khoa = DispatchQueue(label: "ghidau.khoa")
    private let nenAm = NenAm()
    private let vt = CLLocationManager(), cam = CMMotionManager(), tra = CLGeocoder()
    private var lucVT = Date.distantPast, muonVT = false, choVT: [CAPPluginCall] = [], gocCu = -1

    override func load() {
        layGio()
        khoa.async { _ = try? Khoa.lay() }
        try? FileManager.default.removeItem(at: Self.kho)
        try? FileManager.default.createDirectory(at: Self.kho, withIntermediateDirectories: true)
        DispatchQueue.main.async {
            self.vt.delegate = self
            self.vt.desiredAccuracy = kCLLocationAccuracyBest
            self.vt.pausesLocationUpdatesAutomatically = false
            // Máy đứng yên thì iOS thôi báo, mà vị trí cũ quá 2 phút không được in lên ảnh. Hỏi lại để có vị trí mới
            Timer.scheduledTimer(withTimeInterval: 20, repeats: true) { [weak self] _ in
                guard let self, self.muonVT, UIApplication.shared.applicationState == .active, Date().timeIntervalSince(self.lucVT) > 40 else { return }
                self.vt.stopUpdatingLocation()
                self.vt.startUpdatingLocation()
            }
            self.theoHuong()
        }
        let t = NotificationCenter.default
        t.addObserver(self, selector: #selector(hien), name: UIApplication.willEnterForegroundNotification, object: nil)
        t.addObserver(self, selector: #selector(an), name: UIApplication.didEnterBackgroundNotification, object: nil)
    }

    @objc private func hien() {
        gocCu = -1
        theoHuong()
        layGio()
        if muonVT { vt.startUpdatingLocation() }
    }

    @objc private func an() {
        cam.stopAccelerometerUpdates()
        vt.stopUpdatingLocation()
    }

    private func bao(_ ten: String, _ d: [String: Any] = [:]) {
        guard let j = try? JSONSerialization.data(withJSONObject: d), let s = String(data: j, encoding: .utf8) else { return }
        DispatchQueue.main.async { self.bridge?.triggerWindowJSEvent(eventName: ten, data: s) }
    }

    /// Dùng cảm biến gia tốc vì hướng do iOS báo sẽ đứng yên khi người dùng khóa xoay màn hình.
    private func theoHuong() {
        guard cam.isAccelerometerAvailable, !cam.isAccelerometerActive else { return }
        cam.accelerometerUpdateInterval = 0.25
        cam.startAccelerometerUpdates(to: .main) { [weak self] d, _ in
            guard let self, let a = d?.acceleration, (a.x * a.x + a.y * a.y) * 4 >= a.z * a.z else { return }
            var g = 90 - Int((atan2(-a.y, a.x) * 180 / .pi).rounded())
            g = ((g % 360) + 360) % 360
            let goc = (g + 45) / 90 % 4 * 90, lech = abs(g - goc)
            if min(lech, 360 - lech) > 30 || goc == self.gocCu { return }
            self.gocCu = goc
            self.bao("ghidauhuong", ["goc": goc])
        }
    }

    // MARK: Tệp tạm

    private static let kho = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("ghidau")

    private static func tam(_ id: String?) throws -> URL {
        guard let id, id.range(of: "^[A-Za-z0-9_]{1,60}$", options: .regularExpression) != nil else { throw Loi("id") }
        return kho.appendingPathComponent(id)
    }

    /// Tên tệp, tên thư mục chỉ giữ ký tự an toàn.
    private static func sach(_ s: String?, _ macDinh: String) -> String {
        var t = (s ?? "").replacingOccurrences(of: "[\\\\/:*?\"<>|\\p{Cntrl}]", with: "_", options: .regularExpression)
        t = String(t.trimmingCharacters(in: CharacterSet(charactersIn: ". ")).suffix(120))
        return t.isEmpty ? macDinh : t
    }

    private static func ngan(_ ten: String) throws -> URL {
        let d = kho.appendingPathComponent(ten + "_" + UUID().uuidString)
        try FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    /// Chuyển tệp tạm sang một thư mục riêng, mang tên thật để người nhận thấy đúng tên.
    private static func datTen(_ id: String?, _ ten: String?, _ macDinh: String, _ d: URL? = nil) throws -> URL {
        let o = try (d ?? ngan("gui")).appendingPathComponent(sach(ten, macDinh))
        if FileManager.default.fileExists(atPath: o.path) { try FileManager.default.removeItem(at: o) }
        try FileManager.default.moveItem(at: tam(id), to: o)
        return o
    }

    @objc func write(_ call: CAPPluginCall) {
        io.async {
            do {
                let f = try Self.tam(call.getString("id"))
                guard let b = Data(base64Encoded: call.getString("data") ?? "", options: .ignoreUnknownCharacters) else { throw Loi("base64") }
                if !FileManager.default.fileExists(atPath: f.path), !FileManager.default.createFile(atPath: f.path, contents: nil) { throw Loi("tạo tệp") }
                let h = try FileHandle(forWritingTo: f)
                defer { try? h.close() }
                // Video ghi lại vài byte ở đầu tệp khi kết thúc, nên phải ghi đúng vị trí
                if let p = (call.options["pos"] as? NSNumber)?.uint64Value { try h.seek(toOffset: p) } else { try h.seekToEnd() }
                try h.write(contentsOf: b)
                call.resolve()
            } catch { call.reject("Không ghi được tệp tạm", nil, error) }
        }
    }

    @objc func bam(_ call: CAPPluginCall) {
        io.async {
            do {
                let h = try FileHandle(forReadingFrom: Self.tam(call.getString("id")))
                defer { try? h.close() }
                var m = SHA256(), n = 0
                while let b = try h.read(upToCount: 1 << 18), !b.isEmpty {
                    m.update(data: b)
                    n += b.count
                }
                call.resolve(["bam": Data(m.finalize()).base64EncodedString(), "n": n])
            } catch { call.reject("Không đọc được tệp tạm", nil, error) }
        }
    }

    @objc func am(_ call: CAPPluginCall) {
        tieng.async {
            do {
                if call.getBool("bat") ?? false {
                    try self.nenAm.bat(call.getInt("tanSo") ?? 48000, call.getInt("kenh") ?? 1)
                    call.resolve()
                } else {
                    call.resolve(try self.nenAm.nen(Data(base64Encoded: call.getString("data") ?? "") ?? Data(), call.getBool("het") ?? false))
                }
            } catch {
                self.nenAm.tat()
                call.reject("Không nén được âm thanh", nil, error)
            }
        }
    }

    /// Giữ màn hình sáng trong lúc quay.
    @objc func sang(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = call.getBool("on") ?? false
            call.resolve()
        }
    }

    // MARK: Lưu: ảnh, video vào ứng dụng Ảnh; PDF, Word vào ứng dụng Tệp

    @objc func save(_ call: CAPPluginCall) {
        let mime = call.getString("mime") ?? "", muc = Self.sach(call.getString("folder"), "GhiDau")
        guard mime.hasPrefix("image/") || mime.hasPrefix("video/") else {
            io.async {
                do {
                    let q = FileManager.default, d = q.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent(muc)
                    try q.createDirectory(at: d, withIntermediateDirectories: true)
                    let ten = Self.sach(call.getString("name"), "GhiDau") as NSString
                    var o = d.appendingPathComponent(ten as String), i = 1
                    while q.fileExists(atPath: o.path) {
                        o = d.appendingPathComponent("\(ten.deletingPathExtension)_\(i)" + (ten.pathExtension.isEmpty ? "" : "." + ten.pathExtension))
                        i += 1
                    }
                    try q.moveItem(at: Self.tam(call.getString("id")), to: o)
                    call.resolve(["uri": "tep://" + muc + "/" + o.lastPathComponent])
                } catch { call.reject("Không lưu được", nil, error) }
            }
            return
        }
        PHPhotoLibrary.requestAuthorization(for: .readWrite) { q in
            self.io.async {
                guard q == .authorized || q == .limited else {
                    call.reject("Chưa được cấp quyền lưu")
                    return
                }
                do {
                    let f = try Self.datTen(call.getString("id"), call.getString("name"), mime.hasPrefix("video/") ? "GhiDau.mp4" : "GhiDau.jpg")
                    // Chỉ được cấp quyền giới hạn thì iOS không cho tạo album, ảnh vẫn vào thư viện
                    let album = q == .authorized ? try? Self.album(muc) : nil
                    var id = ""
                    try PHPhotoLibrary.shared().performChangesAndWait {
                        let y = PHAssetCreationRequest.forAsset(), c = PHAssetResourceCreationOptions()
                        c.originalFilename = f.lastPathComponent
                        c.shouldMoveFile = true
                        y.addResource(with: mime.hasPrefix("video/") ? .video : .photo, fileURL: f, options: c)
                        if let p = y.placeholderForCreatedAsset {
                            id = p.localIdentifier
                            if let album { PHAssetCollectionChangeRequest(for: album)?.addAssets([p] as NSArray) }
                        }
                    }
                    call.resolve(["uri": "ph://" + id])
                } catch { call.reject("Không lưu được", nil, error) }
            }
        }
    }

    private static func album(_ ten: String) throws -> PHAssetCollection? {
        let o = PHFetchOptions()
        o.predicate = NSPredicate(format: "title = %@", ten)
        if let a = PHAssetCollection.fetchAssetCollections(with: .album, subtype: .albumRegular, options: o).firstObject { return a }
        var id = ""
        try PHPhotoLibrary.shared().performChangesAndWait {
            id = PHAssetCollectionChangeRequest.creationRequestForAssetCollection(withTitle: ten).placeholderForCreatedAssetCollection.localIdentifier
        }
        return PHAssetCollection.fetchAssetCollections(withLocalIdentifiers: [id], options: nil).firstObject
    }

    /// Chép nguyên byte từ thư viện ra tệp tạm, để mã xác thực còn nguyên.
    private static func layRa(_ uri: String, _ d: URL? = nil, _ xong: @escaping (Result<URL, Error>) -> Void) {
        let ds = PHAsset.fetchAssets(withLocalIdentifiers: [uri.replacingOccurrences(of: "ph://", with: "")], options: nil)
        guard uri.hasPrefix("ph://"), let a = ds.firstObject, let r = PHAssetResource.assetResources(for: a).first(where: { $0.type == .video || $0.type == .photo }) else {
            xong(.failure(Loi("Không còn trong thư viện")))
            return
        }
        do {
            let o = try (d ?? ngan("xem")).appendingPathComponent(sach(r.originalFilename, "GhiDau.mp4")), c = PHAssetResourceRequestOptions()
            c.isNetworkAccessAllowed = true
            PHAssetResourceManager.default().writeData(for: r, toFile: o, options: c) { e in xong(e.map { .failure($0) } ?? .success(o)) }
        } catch { xong(.failure(error)) }
    }

    /// Video đã nằm trong thư viện: lấy ra tệp tạm để xem trong app.
    @objc func mo(_ call: CAPPluginCall) {
        io.async {
            Self.layRa(call.getString("uri") ?? "") { r in
                switch r {
                case .success(let u): call.resolve(["duong": u.absoluteString])
                case .failure(let e): call.reject("Không mở được", nil, e)
                }
            }
        }
    }

    // MARK: Chia sẻ, in

    private func bang(_ ds: [URL], _ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let g = self.bridge?.viewController else { return call.reject("Không chia sẻ được") }
            let v = UIActivityViewController(activityItems: ds, applicationActivities: nil)
            v.popoverPresentationController?.sourceView = g.view
            v.popoverPresentationController?.sourceRect = CGRect(x: g.view.bounds.midX, y: g.view.bounds.maxY - 60, width: 1, height: 1)
            g.present(v, animated: true) { call.resolve() }
        }
    }

    @objc func share(_ call: CAPPluginCall) {
        io.async {
            do { self.bang([try Self.datTen(call.getString("id"), call.getString("name"), "GhiDau")], call) } catch { call.reject("Không chia sẻ được", nil, error) }
        }
    }

    @objc func shareN(_ call: CAPPluginCall) {
        io.async {
            do {
                guard let a = try JSONSerialization.jsonObject(with: Data((call.getString("ds") ?? "[]").utf8)) as? [[String: Any]], !a.isEmpty else { throw Loi("rỗng") }
                let d = try Self.ngan("gui")
                var ra: [URL] = []
                for (i, x) in a.enumerated() {
                    if let u = x["uri"] as? String, !u.isEmpty {
                        let con = d.appendingPathComponent("\(i)"), cho = DispatchSemaphore(value: 0)
                        try FileManager.default.createDirectory(at: con, withIntermediateDirectories: true)
                        var kq: Result<URL, Error> = .failure(Loi("video"))
                        Self.layRa(u, con) { kq = $0; cho.signal() }
                        cho.wait()
                        ra.append(try kq.get())
                    } else { ra.append(try Self.datTen(x["id"] as? String, x["name"] as? String, "GhiDau.jpg", d)) }
                }
                self.bang(ra, call)
            } catch { call.reject("Không chia sẻ được", nil, error) }
        }
    }

    @objc func print(_ call: CAPPluginCall) {
        io.async {
            do {
                let f = try Self.datTen(call.getString("id"), call.getString("name"), "GhiDau.pdf")
                DispatchQueue.main.async {
                    let p = UIPrintInteractionController.shared, i = UIPrintInfo(dictionary: nil)
                    i.jobName = f.lastPathComponent
                    i.outputType = .general
                    p.printInfo = i
                    p.printingItem = f
                    if p.present(animated: true, completionHandler: nil) { call.resolve() } else { call.reject("Máy không hỗ trợ in") }
                }
            } catch { call.reject("Không in được", nil, error) }
        }
    }

    // MARK: Địa chỉ, vị trí

    @objc func geocode(_ call: CAPPluginCall) {
        guard let lat = call.getDouble("lat"), let lon = call.getDouble("lon") else { return call.resolve(["text": ""]) }
        tra.reverseGeocodeLocation(CLLocation(latitude: lat, longitude: lon), preferredLocale: Locale(identifier: call.getString("lang") ?? "vi-VN")) { p, _ in
            var ra: [String] = []
            if let p = p?.first {
                for x in [p.name, p.subLocality, p.locality, p.subAdministrativeArea, p.administrativeArea, p.country] {
                    // Bỏ phần lặp và mã Plus Code
                    guard let x, !x.isEmpty, !ra.contains(x), x.range(of: "^[0-9A-Z]{4,8}\\+", options: .regularExpression) == nil else { continue }
                    ra.append(x)
                }
            }
            call.resolve(["text": ra.joined(separator: ", ")])
        }
    }

    @objc func batVT(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.gocCu = -1 // hướng báo trước khi trang tải xong thì bị mất, báo lại
            self.choVT.append(call)
            if self.vt.authorizationStatus == .notDetermined { self.vt.requestWhenInUseAuthorization() } else { self.sauVT() }
        }
    }

    private func sauVT() {
        let q = vt.authorizationStatus, ok = q == .authorizedWhenInUse || q == .authorizedAlways, ds = choVT
        choVT = []
        if ok {
            muonVT = true
            vt.startUpdatingLocation()
        }
        for c in ds { ok ? c.resolve() : c.reject("Chưa được cấp quyền vị trí") }
    }

    func locationManagerDidChangeAuthorization(_ m: CLLocationManager) {
        if m.authorizationStatus != .notDetermined { sauVT() }
    }

    func locationManager(_ m: CLLocationManager, didUpdateLocations ds: [CLLocation]) {
        guard let l = ds.last, l.horizontalAccuracy >= 0 else { return }
        let tuoi = max(0, -l.timestamp.timeIntervalSinceNow) * 1000
        if tuoi > 60_000 { return }
        lucVT = l.timestamp
        var gia = l.sourceInformation?.isSimulatedBySoftware ?? false
        #if targetEnvironment(simulator)
        gia = false
        #endif
        bao("ghidauvitri", ["lat": l.coordinate.latitude, "lon": l.coordinate.longitude, "acc": l.horizontalAccuracy, "tuoi": tuoi, "gia": gia])
    }

    func locationManager(_ m: CLLocationManager, didFailWithError error: Error) {}

    // MARK: Ký, giờ, thông tin máy

    @objc func ky(_ call: CAPPluginCall) {
        khoa.async {
            do { call.resolve(try Khoa.ky(call.getString("du") ?? "")) } catch { call.reject("Không ký được", nil, error) }
        }
    }

    private func layGio() {
        Gio.lamMoi { self.bao("ghidaugio") }
    }

    @objc func gio(_ call: CAPPluginCall) {
        layGio()
        let t = Gio.chuan()
        call.resolve(["tin": t, "nguon": t > 0 ? "mang" : "", "he": Date().timeIntervalSince1970 * 1000])
    }

    @objc func loi(_ call: CAPPluginCall) {
        var u = utsname()
        uname(&u)
        let may = withUnsafeBytes(of: &u.machine) { String(decoding: $0.prefix { $0 != 0 }, as: UTF8.self) }
        DispatchQueue.main.async { call.resolve(["may": "Apple " + may, "os": UIDevice.current.systemName + " " + UIDevice.current.systemVersion, "ds": "[]"]) }
    }
}

/// Giờ chuẩn, không phụ thuộc đồng hồ của máy: hỏi máy chủ giờ rồi đếm tiếp bằng đồng hồ chạy từ lúc bật máy.
/// Mốc chỉ giữ trong lúc app còn chạy, mở lại app thì hỏi lại.
enum Gio {
    private static let khoa = NSLock(), mang = DispatchQueue(label: "ghidau.gio")
    private static let toiThieu = 1_767_225_600_000.0 // 01/01/2026
    private static var utc = 0.0, luc = 0.0, hoiLuc = -1e9

    /// Mili giây từ lúc bật máy, tính cả lúc máy ngủ.
    private static func dem() -> Double { Double(clock_gettime_nsec_np(CLOCK_MONOTONIC_RAW)) / 1e6 }

    static func chuan() -> Double {
        khoa.lock()
        defer { khoa.unlock() }
        return utc == 0 ? 0 : (utc + dem() - luc).rounded()
    }

    private static func dat(_ u: Double, _ m: Double) -> Bool {
        if u < toiThieu { return false }
        khoa.lock()
        utc = u
        luc = m
        khoa.unlock()
        return true
    }

    static func lamMoi(_ xong: @escaping () -> Void) {
        khoa.lock()
        let n = dem(), can = !(utc != 0 && n - luc < 6 * 3_600_000) && n - hoiLuc >= 20_000
        if can { hoiLuc = n }
        khoa.unlock()
        if !can { return }
        mang.async { if ntp("time.apple.com") || ntp("time.cloudflare.com") || http("https://www.cloudflare.com/cdn-cgi/trace") || http("https://www.google.com/generate_204") { xong() } }
    }

    private static func ntp(_ may: String) -> Bool {
        let c = NWConnection(host: NWEndpoint.Host(may), port: 123, using: .udp), cho = DispatchSemaphore(value: 0)
        var b = [UInt8](repeating: 0, count: 48), t0 = 0.0, ok = false
        b[0] = 0x23
        let so = (0..<8).map { _ in UInt8.random(in: 0...255) }
        b.replaceSubrange(40..<48, with: so)
        c.stateUpdateHandler = { s in
            guard case .ready = s else { return }
            t0 = dem()
            c.send(content: Data(b), completion: .contentProcessed { _ in })
            c.receiveMessage { d, _, _, _ in
                let t1 = dem()
                defer { cho.signal() }
                // Đúng câu trả lời cho câu hỏi vừa gửi, từ máy chủ đã đồng bộ, và không đến quá muộn
                guard t1 - t0 < 2000, let r = d.map([UInt8].init), r.count >= 48, r[0] & 7 == 4, r[0] & 0xC0 != 0xC0, (1...15).contains(r[1]), Array(r[24..<32]) == so else { return }
                let doc = { (i: Int) in r[i..<i + 4].reduce(0.0) { $0 * 256 + Double($1) } }
                var giay = doc(40)
                if giay == 0 { return }
                if giay < 2_147_483_648 { giay += 4_294_967_296 }
                ok = dat((giay - 2_208_988_800) * 1000 + doc(44) / 4_294_967_296 * 1000 + (t1 - t0) / 2, t1)
            }
        }
        c.start(queue: DispatchQueue(label: "ghidau.ntp"))
        _ = cho.wait(timeout: .now() + 3)
        c.cancel()
        return ok
    }

    /// Mạng chặn cổng giờ thì lấy giờ trong phần đầu trả lời của trang web. Sai số khoảng một giây.
    /// Chỉ dùng trang không lưu đệm: api.github.com từng trả giờ chậm 10 giây.
    private static func http(_ trang: String) -> Bool {
        var y = URLRequest(url: URL(string: trang)!, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 5)
        y.httpMethod = "HEAD"
        let cho = DispatchSemaphore(value: 0)
        var ok = false
        let t0 = dem()
        URLSession.shared.dataTask(with: y) { _, r, _ in
            defer { cho.signal() }
            let f = DateFormatter()
            f.locale = Locale(identifier: "en_US_POSIX")
            f.dateFormat = "EEE, dd MMM yyyy HH:mm:ss zzz"
            guard dem() - t0 < 4000, let h = r as? HTTPURLResponse, (Int(h.value(forHTTPHeaderField: "Age") ?? "0") ?? 0) == 0, let s = h.value(forHTTPHeaderField: "Date"), let d = f.date(from: s) else { return }
            ok = dat(d.timeIntervalSince1970 * 1000 + 500, dem())
        }.resume()
        _ = cho.wait(timeout: .now() + 6)
        return ok
    }
}

/// Khóa ký mã xác thực, nằm trong Secure Enclave của iPhone, app không đọc ra được.
/// iOS không có chuỗi chứng thư công khai như Android, nên khóa chỉ chứng minh tệp chưa bị sửa, không chứng minh ứng dụng và thiết bị.
enum Khoa {
    private static var tepKhoa: URL {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("khoa.bin")
    }
    private static var nho: (ky: (Data) throws -> Data, cong: Data)?

    static func lay() throws -> (ky: (Data) throws -> Data, cong: Data) {
        if let nho { return nho }
        let q = FileManager.default, cu = try? Data(contentsOf: tepKhoa)
        try? q.createDirectory(at: tepKhoa.deletingLastPathComponent(), withIntermediateDirectories: true)
        if SecureEnclave.isAvailable {
            // Khóa cũ không mở được (chuyển máy, khôi phục) thì tạo khóa mới
            let k: SecureEnclave.P256.Signing.PrivateKey
            if let cu, let c = try? SecureEnclave.P256.Signing.PrivateKey(dataRepresentation: cu) { k = c } else {
                k = try SecureEnclave.P256.Signing.PrivateKey()
                try k.dataRepresentation.write(to: tepKhoa, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
            }
            nho = ({ try k.signature(for: $0).derRepresentation }, k.publicKey.derRepresentation)
        } else {
            let k = P256.Signing.PrivateKey()
            nho = ({ try k.signature(for: $0).derRepresentation }, k.publicKey.derRepresentation)
        }
        return nho!
    }

    static func ky(_ du: String) throws -> [String: Any] {
        let k = try lay()
        return ["c": try k.ky(Data(du.utf8)).base64EncodedString(), "cc": [try chungThu(k).base64EncodedString()]]
    }

    private static func goi(_ the: UInt8, _ b: Data) -> Data {
        var r = Data([the])
        if b.count < 128 { r.append(UInt8(b.count)) } else {
            let n = withUnsafeBytes(of: UInt32(b.count).bigEndian) { Array($0.drop { $0 == 0 }) }
            r.append(0x80 | UInt8(n.count))
            r.append(contentsOf: n)
        }
        return r + b
    }

    /// Chứng thư X.509 tự ký, chỉ để mang khóa công khai theo đúng khuôn mà trang kiểm tra đang đọc.
    private static func chungThu(_ k: (ky: (Data) throws -> Data, cong: Data)) throws -> Data {
        let thuat = goi(0x30, Data([0x06, 0x08, 0x2A, 0x86, 0x48, 0xCE, 0x3D, 0x04, 0x03, 0x02]))
        let ten = goi(0x30, goi(0x31, goi(0x30, Data([0x06, 0x03, 0x55, 0x04, 0x03]) + goi(0x0C, Data("Ghi Dau iOS".utf8)))))
        let han = goi(0x30, goi(0x17, Data("260101000000Z".utf8)) + goi(0x17, Data("491231235959Z".utf8)))
        let than = goi(0x30, goi(0xA0, Data([0x02, 0x01, 0x02])) + Data([0x02, 0x01, 0x01]) + thuat + ten + han + ten + k.cong)
        return goi(0x30, than + thuat + goi(0x03, Data([0]) + (try k.ky(than))))
    }
}

/// Nén AAC cho tiếng của video.
final class NenAm {
    private var may: AVAudioConverter?, vao: AVAudioFormat?, asc: Data?

    func bat(_ tanSo: Int, _ kenh: Int) throws {
        tat()
        let bang = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000]
        guard let i = bang.firstIndex(of: tanSo),
              let v = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: Double(tanSo), channels: AVAudioChannelCount(kenh), interleaved: true),
              let r = AVAudioFormat(settings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: Double(tanSo), AVNumberOfChannelsKey: kenh]),
              let m = AVAudioConverter(from: v, to: r) else { throw Loi("tần số \(tanSo)") }
        if let b = m.applicableEncodeBitRates?.map({ $0.intValue }).filter({ $0 <= 96000 }).max() { m.bitRate = b }
        may = m
        vao = v
        asc = Data([UInt8(2 << 3 | i >> 1), UInt8((i & 1) << 7 | kenh << 3)])
    }

    /// Nhận PCM 16 bit, trả về các khung AAC đã xong. asc: phần mô tả bộ giải mã, có ở lần đầu.
    func nen(_ pcm: Data, _ het: Bool) throws -> [String: Any] {
        guard let may, let vao else { throw Loi("chưa bật") }
        let co = Int(vao.streamDescription.pointee.mBytesPerFrame), n = pcm.count / co
        var goi: AVAudioPCMBuffer?
        if n > 0, let b = AVAudioPCMBuffer(pcmFormat: vao, frameCapacity: AVAudioFrameCount(n)) {
            b.frameLength = AVAudioFrameCount(n)
            pcm.withUnsafeBytes { s in b.int16ChannelData![0].withMemoryRebound(to: UInt8.self, capacity: n * co) { d in _ = memcpy(d, s.baseAddress!, n * co) } }
            goi = b
        }
        var ds: [String] = []
        while true {
            let ra = AVAudioCompressedBuffer(format: may.outputFormat, packetCapacity: 16, maximumPacketSize: max(may.maximumOutputPacketSize, 2048))
            var e: NSError?
            let tt = may.convert(to: ra, error: &e) { _, s in
                if let g = goi {
                    goi = nil
                    s.pointee = .haveData
                    return g
                }
                s.pointee = het ? .endOfStream : .noDataNow
                return nil
            }
            if let e { throw e }
            if let p = ra.packetDescriptions {
                for i in 0..<Int(ra.packetCount) { ds.append(Data(bytes: ra.data + Int(p[i].mStartOffset), count: Int(p[i].mDataByteSize)).base64EncodedString()) }
            }
            if tt != .haveData || ra.packetCount == 0 { break }
        }
        var j: [String: Any] = ["ds": ds]
        if let asc {
            j["asc"] = asc.base64EncodedString()
            self.asc = nil
        }
        if het { tat() }
        return j
    }

    func tat() {
        may = nil
        vao = nil
        asc = nil
    }
}
