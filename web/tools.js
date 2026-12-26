/* Ghi Dấu: mục Công cụ (quét, PDF, đọc chữ, mã QR). Mọi xử lý chạy trên máy người dùng. */
{
const {$,S,st,keep,tr,toast,saveFile,shareFile,btns,wrap,FF,LANG,LK,ui}=window.GD;
/* vi, en, zh, ko, ja, th, id, es */
Object.assign(S,{
doc_:["Chụp giấy tờ, tự cắt mép và làm rõ chữ", "Photograph paper, crop edges and sharpen text", "拍摄纸张，自动裁边并增强文字", "종이를 찍어 가장자리를 자르고 선명하게", "紙を撮り、縁を切り抜いて文字をくっきり", "ถ่ายเอกสาร ตัดขอบ และทำให้ชัด", "Foto kertas, potong tepi, perjelas teks", "Fotografíe papel, recorte bordes y aclare el texto"],
idc_:["Đặt mặt trước và mặt sau lên một trang A4", "Put front and back on one A4 page", "正反面排在一张 A4 上", "앞뒷면을 A4 한 장에", "表と裏をA4一枚に", "วางหน้าและหลังในหน้า A4 เดียว", "Depan dan belakang di satu halaman A4", "Anverso y reverso en una página A4"],
ocr_:["Lấy chữ trong ảnh để sao chép hoặc lưu Word", "Get text from a photo to copy or save as Word", "提取照片文字，可复制或存为 Word", "사진 속 글자를 복사하거나 Word로 저장", "写真の文字をコピー、Wordに保存", "ดึงข้อความจากภาพเพื่อคัดลอกหรือบันทึก Word", "Ambil teks dari foto untuk disalin atau Word", "Extraiga texto para copiar o guardar en Word"],
qr_:["Đọc nội dung mã, kiểm tra trước khi mở", "Read a code and check it before opening", "读取内容，打开前先查看", "내용을 읽고 열기 전에 확인", "内容を読み、開く前に確認", "อ่านรหัสและตรวจก่อนเปิด", "Baca isi kode, periksa sebelum dibuka", "Lea el código y revíselo antes de abrir"],
i2p_:["Gộp nhiều ảnh thành một tệp PDF", "Combine photos into one PDF", "将多张图片合成一个 PDF", "여러 사진을 PDF 하나로", "複数の写真を一つのPDFに", "รวมหลายภาพเป็น PDF เดียว", "Gabung banyak foto jadi satu PDF", "Reúna varias fotos en un PDF"],
merge_:["Nối nhiều PDF và ảnh thành một tệp", "Join PDFs and photos into one file", "将多个 PDF 和图片合并", "여러 PDF와 사진을 하나로", "複数のPDFと写真を一つに", "ต่อ PDF และภาพหลายไฟล์เป็นไฟล์เดียว", "Satukan PDF dan foto jadi satu file", "Una varios PDF y fotos en un archivo"],
order_:["Đổi thứ tự, xoay, xóa hoặc lấy riêng vài trang", "Move, rotate, delete or pick out pages", "调整顺序、旋转、删除或提取页面", "순서 변경, 회전, 삭제, 일부 추출", "順番変更、回転、削除、一部を抽出", "สลับ หมุน ลบ หรือเลือกบางหน้า", "Ubah urutan, putar, hapus, atau ambil halaman", "Mueva, gire, elimine o extraiga páginas"],
sign_:["Ký bằng tay và đặt vào đúng chỗ", "Sign by hand and place it where needed", "手写签名并放到指定位置", "손으로 서명해 원하는 곳에 배치", "手書き署名を好きな位置に", "ลงชื่อด้วยมือและวางในตำแหน่งที่ต้องการ", "Tanda tangan tangan, taruh di tempatnya", "Firme a mano y colóquela en su sitio"],
mark_:["In chữ mờ lên mọi trang, ví dụ mục đích sử dụng", "Faint text on every page, such as its purpose", "在每页加上浅色文字，如用途说明", "모든 페이지에 용도 등 흐린 글자 표시", "用途などの薄い文字を全ページに", "ใส่ข้อความจางทุกหน้า เช่น วัตถุประสงค์", "Teks samar di tiap halaman, misalnya tujuan", "Texto tenue en cada página, como su finalidad"],
lock_:["Đặt mật khẩu để người khác không mở được", "Set a password so others can't open it", "设置密码，防止他人打开", "암호를 걸어 다른 사람이 열지 못하게", "パスワードで他の人が開けないように", "ตั้งรหัสเพื่อไม่ให้ผู้อื่นเปิด", "Beri kata sandi agar tidak dibuka orang lain", "Ponga contraseña para que otros no lo abran"],
comp_:["Giảm dung lượng để gửi email, Zalo", "Make the file smaller to send", "缩小文件，方便发送", "보내기 쉽게 용량 줄이기", "送りやすいように容量を小さく", "ลดขนาดไฟล์เพื่อส่งต่อ", "Perkecil ukuran agar mudah dikirim", "Reduzca el tamaño para enviarlo"],
p2i_:["Lưu từng trang PDF thành ảnh", "Save each PDF page as an image", "将每页 PDF 存为图片", "PDF 각 페이지를 이미지로", "PDFの各ページを画像に", "บันทึกแต่ละหน้าเป็นภาพ", "Simpan tiap halaman sebagai gambar", "Guarde cada página como imagen"],
long_:["Nối các trang thành một ảnh dài để xem nhanh", "Stack pages into one tall image", "将各页拼成一张长图", "페이지를 이어 긴 이미지 하나로", "ページをつないで一枚の縦長画像に", "ต่อทุกหน้าเป็นภาพยาวภาพเดียว", "Sambung halaman jadi satu gambar panjang", "Una las páginas en una imagen larga"],
toolsI:["Ngoài chụp ảnh, Ghi Dấu còn giúp bạn xử lý giấy tờ. Mọi việc làm ngay trên máy, không tải tệp lên mạng.", "Beyond photos, Ghi Dấu also handles your paperwork. Everything runs on your phone and nothing is uploaded.", "除了拍照，Ghi Dấu 还能处理文件。全部在手机上完成，不会上传。", "사진 외에도 서류를 처리할 수 있습니다. 모두 휴대폰에서 처리되며 업로드하지 않습니다.", "写真のほかに書類も扱えます。すべて端末内で処理し、アップロードしません。", "นอกจากถ่ายภาพ ยังช่วยจัดการเอกสาร ทำงานในเครื่องทั้งหมด ไม่อัปโหลดไฟล์", "Selain foto, Ghi Dấu juga mengurus dokumen. Semua diproses di ponsel, tanpa unggah.", "Además de fotos, Ghi Dấu trabaja con sus papeles. Todo se hace en el teléfono, sin subir nada."],
gVer:["Kiểm chứng", "Verification", "验证", "검증", "検証", "การตรวจสอบ", "Verifikasi", "Verificación"],
kiem:["Kiểm tra ảnh, video, báo cáo", "Check photos, videos, reports", "检查照片、视频、报告", "사진·동영상·보고서 확인", "写真・動画・レポートを確認", "ตรวจภาพ วิดีโอ รายงาน", "Periksa foto, video, laporan", "Comprobar fotos, vídeos, informes"],
kiem_:["Xem tệp tạo bằng Ghi Dấu có bị sửa sau đó không", "See if a Ghi Dấu file was changed afterwards", "查看 Ghi Dấu 文件之后是否被修改", "Ghi Dấu 파일이 이후 수정되었는지 확인", "Ghi Dấuのファイルが後から変更されたか確認", "ดูว่าไฟล์ Ghi Dấu ถูกแก้ภายหลังหรือไม่", "Lihat apakah file Ghi Dấu diubah setelahnya", "Vea si un archivo de Ghi Dấu se modificó después"],
verI:["Chọn ảnh, video hoặc báo cáo PDF tạo bằng Ghi Dấu, dùng tệp gốc. Việc kiểm tra làm ngay trên máy, không tải tệp lên mạng.", "Choose original photos, videos or PDF reports made with Ghi Dấu. Checking happens on your phone; nothing is uploaded.", "选择由 Ghi Dấu 生成的原始照片、视频或 PDF 报告。检查在手机上完成，不会上传。", "Ghi Dấu로 만든 원본 사진, 동영상, PDF 보고서를 선택하세요. 휴대폰에서 확인하며 업로드하지 않습니다.", "Ghi Dấuで作成した元の写真、動画、PDFレポートを選んでください。端末内で確認し、アップロードしません。", "เลือกภาพ วิดีโอ หรือรายงาน PDF ต้นฉบับจาก Ghi Dấu ตรวจในเครื่อง ไม่อัปโหลดไฟล์", "Pilih foto, video, atau laporan PDF asli dari Ghi Dấu. Pemeriksaan dilakukan di ponsel, tanpa unggah.", "Elija fotos, vídeos o informes PDF originales de Ghi Dấu. La comprobación se hace en el teléfono, sin subir nada."],
verB:["Chọn tệp để kiểm tra", "Choose files to check", "选择要检查的文件", "확인할 파일 선택", "確認するファイルを選ぶ", "เลือกไฟล์ที่จะตรวจ", "Pilih file untuk diperiksa", "Elegir archivos"],
one:["Một trang","Single","单页","한 장","1枚","หน้าเดียว","Satu halaman","Una página"],
many:["Hàng loạt","Batch","连续","여러 장","連続","หลายหน้า","Banyak","Varias"],
fin:["Xong","Done","完成","완료","完了","เสร็จ","Selesai","Listo"],
camH:["Đưa cả tờ giấy vào khung","Fit the whole page in view","将整张纸放入画面","종이 전체를 화면에 담으세요","紙全体を枠に入れてください","ให้เห็นกระดาษทั้งแผ่น","Masukkan seluruh kertas","Encuadre toda la hoja"],
manyH:["Chụp lần lượt từng trang, rồi bấm Xong","Shoot each page, then tap Done","依次拍摄每页，然后点“完成”","한 장씩 찍고 완료를 누르세요","1ページずつ撮り、完了を押します","ถ่ายทีละหน้า แล้วแตะเสร็จ","Foto tiap halaman, lalu ketuk Selesai","Fotografíe cada página y pulse Listo"],
front:["Chụp mặt trước của thẻ","Shoot the front of the card","拍摄卡片正面","카드 앞면을 찍으세요","カードの表面を撮影","ถ่ายด้านหน้าบัตร","Foto sisi depan kartu","Fotografíe el anverso"],
more:["Tùy chọn thêm","More options","更多选项","추가 옵션","その他の設定","ตัวเลือกเพิ่มเติม","Opsi lain","Más opciones"],
tools:["Quét & PDF","Scan & PDF","扫描与PDF","스캔·PDF","スキャンとPDF","สแกนและ PDF","Pindai & PDF","Escanear y PDF"],
gScan:["Quét","Scan","扫描","스캔","スキャン","สแกน","Pindai","Escanear"],
gPdf:["Xử lý PDF","PDF tools","PDF 处理","PDF 작업","PDF処理","จัดการ PDF","Alat PDF","Herramientas PDF"],
recent:["Tài liệu gần đây","Recent documents","最近文档","최근 문서","最近の文書","เอกสารล่าสุด","Dokumen terbaru","Documentos recientes"],
doc:["Quét tài liệu","Scan document","扫描文档","문서 스캔","書類をスキャン","สแกนเอกสาร","Pindai dokumen","Escanear documento"],
idc:["Thẻ 2 mặt","ID card, 2 sides","证件双面","신분증 양면","カード両面","บัตรสองด้าน","Kartu 2 sisi","Tarjeta, 2 caras"],
ocr:["Trích văn bản","Extract text","提取文字","텍스트 추출","文字を抽出","ดึงข้อความ","Ekstrak teks","Extraer texto"],
qr:["Quét mã QR","Scan QR code","扫描二维码","QR 코드 스캔","QRコード読取","สแกน QR","Pindai QR","Escanear QR"],
i2p:["Ảnh thành PDF","Photos to PDF","图片转 PDF","사진을 PDF로","写真をPDFに","ภาพเป็น PDF","Foto ke PDF","Fotos a PDF"],
merge:["Hợp nhất tệp","Merge files","合并文件","파일 병합","ファイル結合","รวมไฟล์","Gabung file","Unir archivos"],
order:["Sắp, tách trang","Reorder, extract","排序与提取页面","페이지 정렬, 추출","並べ替え・抽出","จัดเรียง แยกหน้า","Urutkan, ambil halaman","Ordenar, extraer"],
sign:["Ký tên","Sign","签名","서명","署名","ลงชื่อ","Tanda tangan","Firmar"],
mark:["Thêm chữ mờ","Watermark","添加水印","워터마크","透かし","ลายน้ำ","Tanda air","Marca de agua"],
lock:["Khóa PDF","Lock PDF","加密 PDF","PDF 잠금","PDFをロック","ล็อก PDF","Kunci PDF","Proteger PDF"],
comp:["Nén PDF","Compress PDF","压缩 PDF","PDF 압축","PDFを圧縮","บีบอัด PDF","Kompres PDF","Comprimir PDF"],
p2i:["PDF thành ảnh","PDF to images","PDF 转图片","PDF를 이미지로","PDFを画像に","PDF เป็นภาพ","PDF ke gambar","PDF a imágenes"],
long:["PDF thành ảnh dài","PDF to long image","PDF 转长图","긴 이미지로","PDFを縦長画像に","PDF เป็นภาพยาว","PDF ke gambar panjang","PDF a imagen larga"],
shotP:["Chụp trang","Take page","拍摄页面","페이지 촬영","ページを撮影","ถ่ายหน้า","Foto halaman","Tomar página"],
addI:["Thêm ảnh","Add photos","添加图片","사진 추가","写真を追加","เพิ่มภาพ","Tambah foto","Añadir fotos"],
addF:["Thêm PDF","Add PDF","添加 PDF","PDF 추가","PDFを追加","เพิ่ม PDF","Tambah PDF","Añadir PDF"],
exp:["Xuất tệp","Export","导出","내보내기","書き出し","ส่งออก","Ekspor","Exportar"],
noPage:["Chưa có trang nào. Chụp trang hoặc thêm tệp.","No pages yet. Take a page or add a file.","还没有页面。请拍摄或添加文件。","페이지가 없습니다. 촬영하거나 파일을 추가하세요.","ページがありません。撮影またはファイルを追加してください。","ยังไม่มีหน้า ถ่ายหรือเพิ่มไฟล์","Belum ada halaman. Ambil foto atau tambah file.","Sin páginas. Tome una foto o añada un archivo."],
backS:["Chụp tiếp mặt sau của thẻ.","Now take the back of the card.","请继续拍摄证件背面。","이제 카드 뒷면을 촬영하세요.","続けてカードの裏面を撮影してください。","ถ่ายด้านหลังของบัตรต่อ","Lanjutkan foto sisi belakang kartu.","Ahora tome el reverso de la tarjeta."],
crop:["Cắt và lọc","Crop and filter","裁剪与滤镜","자르기 및 필터","切り抜きと補正","ครอบตัดและปรับภาพ","Potong dan filter","Recortar y filtrar"],
done:["Xong","Done","完成","완료","完了","เสร็จ","Selesai","Listo"],
auto:["Tự tìm mép","Find edges","自动识别边缘","가장자리 찾기","自動で枠検出","หาขอบอัตโนมัติ","Cari tepi","Detectar bordes"],
whole:["Cả ảnh","Whole photo","整张图片","전체 사진","全体","ทั้งภาพ","Seluruh foto","Foto completa"],
f0:["Gốc","Original","原图","원본","元のまま","ต้นฉบับ","Asli","Original"],
f1:["Làm rõ","Enhance","增强","선명하게","くっきり","คมชัด","Perjelas","Mejorar"],
f2:["Xám","Gray","灰度","회색조","グレー","เทา","Abu-abu","Gris"],
f3:["Đen trắng","Black and white","黑白","흑백","白黒","ขาวดำ","Hitam putih","Blanco y negro"],
rot:["Xoay","Rotate","旋转","회전","回転","หมุน","Putar","Girar"],
up:["Lên trước","Move earlier","前移","앞으로","前へ","เลื่อนขึ้น","Majukan","Mover antes"],
down:["Ra sau","Move later","后移","뒤로","後ろへ","เลื่อนลง","Mundurkan","Mover después"],
page:["Trang","Page","页","페이지","ページ","หน้า","Halaman","Página"],
fname:["Tên tệp","File name","文件名","파일 이름","ファイル名","ชื่อไฟล์","Nama file","Nombre del archivo"],
range:["Trang cần xuất, ví dụ 1-3, 5. Để trống là tất cả","Pages to export, e.g. 1-3, 5. Blank means all","导出页面，如 1-3, 5，留空为全部","내보낼 페이지, 예: 1-3, 5. 비우면 전체","書き出すページ（例 1-3, 5）。空欄は全部","หน้าที่ส่งออก เช่น 1-3, 5 เว้นว่างคือทั้งหมด","Halaman, mis. 1-3, 5. Kosong berarti semua","Páginas, p. ej. 1-3, 5. Vacío: todas"],
qual:["Chất lượng","Quality","质量","품질","画質","คุณภาพ","Kualitas","Calidad"],
q0:["Giữ nguyên","Keep original","保持原样","원본 유지","元のまま","คงเดิม","Asli","Original"],
q1:["Nén vừa","Medium","中等压缩","보통 압축","標準圧縮","บีบปานกลาง","Kompres sedang","Media"],
q2:["Nén mạnh","Small file","强压缩","강한 압축","強圧縮","บีบมาก","Kompres kuat","Archivo pequeño"],
qNote:["Khi nén, chữ trong PDF chuyển thành ảnh.","Compressing turns PDF text into pictures.","压缩后 PDF 文字会变为图片。","압축하면 PDF 텍스트가 이미지로 바뀝니다.","圧縮するとPDFの文字は画像になります。","เมื่อบีบอัด ข้อความจะกลายเป็นภาพ","Saat dikompres, teks PDF menjadi gambar.","Al comprimir, el texto pasa a ser imagen."],
pass:["Mật khẩu mở tệp (nếu cần khóa)","Password to open (to lock the file)","打开密码（如需加密）","열기 암호 (잠글 경우)","開くためのパスワード（ロックする場合）","รหัสเปิดไฟล์ (ถ้าต้องการล็อก)","Kata sandi buka file (jika dikunci)","Contraseña de apertura (para proteger)"],
passN:["Quên mật khẩu thì không mở lại được tệp.","If you forget it, the file cannot be opened.","忘记密码将无法打开文件。","암호를 잊으면 파일을 열 수 없습니다.","忘れるとファイルを開けません。","หากลืมรหัสจะเปิดไฟล์ไม่ได้","Jika lupa, file tidak bisa dibuka.","Si la olvida, no podrá abrir el archivo."],
sImg:["Lưu ảnh","Save images","保存图片","이미지 저장","画像を保存","บันทึกภาพ","Simpan gambar","Guardar imágenes"],
sLong:["Lưu ảnh dài","Save long image","保存长图","긴 이미지 저장","縦長画像を保存","บันทึกภาพยาว","Simpan gambar panjang","Guardar imagen larga"],
signH:["Ký vào ô trống","Sign in the box","请在框内签名","상자 안에 서명하세요","枠内に署名してください","ลงชื่อในกรอบ","Tanda tangan di kotak","Firme en el recuadro"],
signP:["Kéo chữ ký đến chỗ cần ký","Drag the signature into place","将签名拖到位置","서명을 원하는 위치로 끌어 놓으세요","署名を配置する場所へドラッグ","ลากลายเซ็นไปยังตำแหน่ง","Seret tanda tangan ke posisinya","Arrastre la firma a su lugar"],
signN:["Đây là hình chữ ký, không phải chữ ký số.","This is a picture of a signature, not a digital signature.","这是签名图片，不是数字签名。","서명 이미지이며 전자서명이 아닙니다.","署名の画像であり、電子署名ではありません。","เป็นภาพลายเซ็น ไม่ใช่ลายเซ็นดิจิทัล","Ini gambar tanda tangan, bukan tanda tangan digital.","Es la imagen de una firma, no una firma digital."],
szL:["Kích thước","Size","大小","크기","大きさ","ขนาด","Ukuran","Tamaño"],
again:["Viết lại","Redo","重写","다시 쓰기","書き直す","เขียนใหม่","Ulangi","Repetir"],
apply:["Đặt chữ ký","Place signature","放置签名","서명 넣기","署名を配置","วางลายเซ็น","Tempatkan","Colocar firma"],
signX:["Bỏ chữ ký","Remove signature","移除签名","서명 제거","署名を削除","ลบลายเซ็น","Hapus tanda tangan","Quitar firma"],
signL:["Trang đã xoay, hãy ký lại.","Page rotated, please sign again.","页面已旋转，请重新签名。","페이지가 회전되었습니다. 다시 서명하세요.","回転したため、もう一度署名してください。","หมุนหน้าแล้ว โปรดลงชื่อใหม่","Halaman diputar, tanda tangani lagi.","Página girada, firme de nuevo."],
tLang:["Ngôn ngữ của văn bản","Language of the text","文字语言","텍스트 언어","文字の言語","ภาษาของข้อความ","Bahasa teks","Idioma del texto"],
run:["Đọc chữ","Read text","识别文字","텍스트 읽기","文字を読み取る","อ่านข้อความ","Baca teks","Leer texto"],
busy:["Đang xử lý","Working","处理中","처리 중","処理中","กำลังทำงาน","Memproses","Procesando"],
copy:["Sao chép","Copy","复制","복사","コピー","คัดลอก","Salin","Copiar"],
copied:["Đã sao chép","Copied","已复制","복사했습니다","コピーしました","คัดลอกแล้ว","Tersalin","Copiado"],
word:["Lưu Word","Save as Word","保存为 Word","Word로 저장","Wordで保存","บันทึกเป็น Word","Simpan Word","Guardar Word"],
ocrN:["Kiểm tra lại số và tên riêng trước khi dùng.","Check numbers and names before use.","使用前请核对数字和姓名。","사용 전 숫자와 이름을 확인하세요.","数字と固有名詞は確認してください。","ตรวจตัวเลขและชื่อก่อนใช้","Periksa angka dan nama sebelum dipakai.","Revise números y nombres antes de usarlo."],
none:["Không tìm thấy nội dung.","Nothing found.","未找到内容。","내용을 찾지 못했습니다.","見つかりませんでした。","ไม่พบเนื้อหา","Tidak ditemukan.","No se encontró nada."],
qrH:["Đưa mã vào khung hình","Point the camera at the code","将二维码对准画面","코드를 화면에 맞추세요","コードを画面に映してください","เล็งกล้องไปที่รหัส","Arahkan kamera ke kode","Apunte la cámara al código"],
qrI:["Chụp hoặc chọn ảnh mã","Take or choose a photo","拍照或选择图片","사진 촬영 또는 선택","撮影または写真を選択","ถ่ายหรือเลือกภาพ","Ambil atau pilih foto","Tomar o elegir foto"],
open:["Mở liên kết","Open link","打开链接","링크 열기","リンクを開く","เปิดลิงก์","Buka tautan","Abrir enlace"],
badPdf:["Không mở được PDF này. Tệp có thể hỏng hoặc đang khóa.","This PDF can't be opened. It may be damaged or locked.","无法打开此 PDF，可能已损坏或加密。","PDF를 열 수 없습니다. 손상되었거나 잠겨 있을 수 있습니다.","このPDFは開けません。破損またはロックの可能性があります。","เปิด PDF นี้ไม่ได้ ไฟล์อาจเสียหรือถูกล็อก","PDF tidak bisa dibuka. Mungkin rusak atau terkunci.","No se puede abrir este PDF. Puede estar dañado o protegido."],
badRange:["Số trang không đúng.","Page numbers are not valid.","页码无效。","페이지 번호가 올바르지 않습니다.","ページ番号が正しくありません。","เลขหน้าไม่ถูกต้อง","Nomor halaman tidak valid.","Los números de página no son válidos."]
});
const ic={kiem:'<path d="M12 3 4.500 6v5.500c0 4.500 3.200 8 7.500 9.500 4.300-1.500 7.500-5 7.500-9.500V6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>',doc:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9h8M8 12h8M8 15h5"/>',idc:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c1-2 5-2 6 0M14 10h4M14 14h4"/>',ocr:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3M20 14v6h-6v-1"/>',i2p:'<rect x="3" y="3" width="13" height="13" rx="2"/><path d="m4 13 4-4 7 7M20 8v13H8"/>',merge:'<path d="M12 3v6m-3-3 3 3 3-3M12 21v-6m-3 3 3-3 3 3M4 12h16"/>',order:'<path d="M8 4v16m-3-3 3 3 3-3M16 20V4m-3 3 3-3 3 3"/>',sign:'<path d="M3 17c3 0 3-9 6-9s-1 9 2 9 2-5 4-5 1 5 3 5h3M3 21h18"/>',mark:'<path d="M5 3h10l4 4v14H5zM8 17l8-8M8 12l3-3M13 17l3-3"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',comp:'<path d="M4 4l5 5M9 5v4H5M20 4l-5 5M15 5v4h4M4 20l5-5M9 19v-4H5M20 20l-5-5M15 19v-4h4"/>',p2i:'<path d="M5 3h9l5 5v13H5zM8 18l3-4 2 2 3-3"/><circle cx="9" cy="10" r="1"/>',long:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 7h4M10 11h4M10 15h4"/>'};
const svg=k=>`<svg class="i" viewBox="0 0 24 24">${ic[k]}</svg>`,X='<button data-x data-a="close"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
const dlg=(id,title,body,cls="full")=>`<dialog id="${id}" class="${cls}"><div class="head"><h2 ${title}></h2>${X}</div><div class="body">${body}</div></dialog>`;
const B=(id,t,c="alt")=>`<button class="${c}" id="${id}" data-t="${t}"></button>`;
const PB=(id,t,d)=>`<button id="${id}"><svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg><span data-t="${t}"></span></button>`;
const host=document.createElement("div");host.innerHTML=`<style>
.tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:4px 16px}.tl.k{padding:8px}.tl button{display:grid;grid-template-columns:48px minmax(0,1fr) 20px;gap:0 14px;align-items:center;text-align:start;padding:8px 6px;font-size:16px;line-height:1.3}.tl button:active{background:var(--soft)}
.tl .ph{grid-row:span 2;width:48px;height:48px;border-radius:14px;background:var(--soft);color:var(--redink);display:grid}.tl b{font-weight:600;align-self:end}.tl small{font-size:14px;color:var(--mute);grid-column:2;align-self:start}.tl button>svg{grid-row:1/3;grid-column:3;width:18px;height:18px;color:var(--mute)}
#dCam{background:#140b0b;color:#fff;overflow:hidden}#dCam[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;padding:var(--safe-area-inset-top,env(safe-area-inset-top,0px)) 0 var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))}
.ct{display:grid;grid-template-columns:52px minmax(0,1fr) 52px;align-items:center;text-align:center;padding:6px;font-size:15px}.ct b{font-weight:500;grid-column:2}.ct #cL{grid-column:3}.ct .on{color:#ffd23f}.cm{display:grid;place-items:center;overflow:hidden}#cW{position:relative;width:100%;height:100%}#cV{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#cQ{position:absolute}#cQ polygon{fill:#ff4b3a2e;stroke:#ff6a5b;stroke-width:3;vector-effect:non-scaling-stroke;stroke-linejoin:round;transition:opacity .2s}
.cs{display:flex;justify-content:center;gap:6px;padding:12px 12px 4px}.cs button{color:#fff;font-weight:600;border-radius:22px;padding:0 20px}.cs [aria-pressed=true]{background:#fff;color:#241212}
.cb{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;justify-items:center;padding:8px 12px 20px}#cI{background:#ffffff24;border-radius:50%;width:52px;height:52px;padding:0}#cI{grid-column:1}#cS{grid-column:2}#cE{grid-column:3}.cb>*{grid-row:1}#cS:disabled{opacity:.5}#cS{width:76px;height:76px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 4px #fff,inset 0 0 0 7px #140b0b;transition:transform .1s}#cS:active{transform:scale(.92)}#cE{display:flex;align-items:center;gap:8px;background:var(--red);color:#fff;font-weight:600;border-radius:14px;padding:4px 14px 4px 4px;min-height:52px;white-space:nowrap}#cE img{width:34px;height:44px;object-fit:cover;border-radius:8px;background:#fff}
.pt{display:grid;grid-template-columns:repeat(auto-fit,minmax(48px,1fr));gap:4px}.pt button{display:grid;justify-items:center;align-content:center;gap:4px;padding:8px 0;font-size:12px;line-height:1.25;background:none;text-align:center}.pt button:active{background:var(--soft)}
.pw{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:2px}.pw>button{padding:0}.pw>button:disabled{opacity:.25}.pw #pp{grid-column:2;touch-action:pan-y}
#dExpt details{border-top:1px solid var(--soft)}#dExpt summary{min-height:48px;display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer;list-style:none}#dExpt summary::-webkit-details-marker{display:none}#dExpt summary::before{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg);transition:transform .15s}#dExpt [open]>summary::before{transform:rotate(45deg)}#dExpt details>*+*{margin-top:14px}
#dDoc .dk{position:sticky;bottom:0;background:var(--bg);padding:10px 0 4px;display:grid}
${XT.CSS}
.sec{font-size:18px;margin:8px 0 0}.rc{display:grid;grid-template-columns:48px minmax(0,1fr) 44px;gap:12px;align-items:center}.rc>button:first-child{display:contents;text-align:left}.rc img{width:48px;height:62px;object-fit:cover;border:1px solid var(--mute);border-radius:4px}.rc b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
#pgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}#pgs button{padding:0;display:grid;gap:4px;font-size:14px}#pgs img,#pgs i{width:100%;aspect-ratio:3/4;object-fit:contain;background:var(--soft);border-radius:6px;display:block}
#cv{display:block;margin:auto;touch-action:none;border-radius:4px}#pp{display:block;margin:auto;max-width:100%;max-height:56vh;box-shadow:0 0 0 1px var(--mute)}
#pad{width:100%;height:220px;background:#fff;border:1.500px solid var(--mute);border-radius:12px;touch-action:none;display:block}
#sb{position:relative;width:fit-content;margin:auto;touch-action:none;box-shadow:0 0 0 1px var(--mute)}#sb canvas{display:block}#sg{position:absolute;outline:2px dashed var(--red);cursor:move}
#qv{width:100%;max-height:52vh;object-fit:cover;border-radius:12px;background:#241212;display:block}#ot,#qt{width:100%;min-height:240px;font-size:16px;border:1.500px solid var(--mute);border-radius:12px;background:var(--bg);padding:12px}#qt{min-height:90px}
input[type=range]{width:100%;accent-color:var(--red);min-height:44px}a.go{border-radius:12px;min-height:44px;display:grid;place-items:center;text-decoration:none;flex:1 1 130px}
#cover{position:fixed;inset:0;margin:auto;width:fit-content;height:fit-content;border:0;border-radius:14px;background:var(--ink);color:var(--bg);padding:18px 26px;font-weight:600}#cover::backdrop{background:#24121266}
</style>`+
dlg("dTools",'data-t="tools"','<p style="margin:0" data-t="toolsI"></p><h3 class="sec" data-t="gScan"></h3><div class="tl k" id="tl0"></div><h3 class="sec" data-t="gPdf"></h3><div class="tl k" id="tl1"></div><h3 class="sec" data-t="gVer"></h3><div class="tl k" id="tl2"></div><h3 class="sec" id="rcH" data-t="recent"></h3><div class="k" id="rcs" style="display:grid;gap:12px;padding-top:12px"></div>')+
dlg("dDoc",'id="docT"',`<div class="acts">${B("dShot","shotP")}${B("dImg","addI")}${B("dFile","addF")}</div><p class="note" id="dHint"></p><div id="pgs"></div><div class="dk">${B("dExp","exp","go")}</div>`)+
`<dialog id="dCam" class="full"><div class="ct"><button data-x data-a="close"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><b id="cH"></b><button id="cL" hidden><svg class="i" viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 8-12h-6z"/></svg></button></div><div class="cm"><div id="cW"><video id="cV" playsinline muted></video><svg id="cQ" viewBox="0 0 1 1" preserveAspectRatio="none"><polygon/></svg></div></div><div class="cs" id="cM"></div><div class="cb"><button id="cI"><svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg></button><button id="cS"></button><button id="cE" hidden><img alt=""><span></span></button></div></dialog>`+
dlg("dCrop",'data-t="crop"',`<canvas id="cv"></canvas><div class="row">${B("cAuto","auto")}${B("cAll","whole")}</div><div class="seg" id="cF"></div>${B("cOk","done","go")}`)+
dlg("dPage",'id="ppT"',`<div class="pw"><button id="pPrev"><svg class="i" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><canvas id="pp"></canvas><button id="pNext" style="grid-column:3"><svg class="i" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div><div class="pt">${PB("pRot","rot","M20 5v5h-5M20 10a8 8 0 1 0 .5 5")}${PB("pCrop","crop","M7 2v15h15M2 7h15v15")}${PB("pSign","sign","M3 17c3 0 3-9 6-9s-1 9 2 9 2-5 4-5 1 5 3 5h3M3 21h18")}${PB("pUnsign","signX","M4 18c3 0 3-8 6-8M14 8l7 7M21 8l-7 7")}${PB("pUp","up","M12 20V5m-6 6 6-6 6 6")}${PB("pDown","down","M12 4v15m-6-6 6 6 6-6")}${PB("pDel","del","M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13")}</div>`)+
dlg("dPad",'data-t="signH"',`<canvas id="pad"></canvas><div class="row">${B("padX","again")}${B("padOk","done","go")}</div><p class="note" data-t="signN"></p>`,"")+
dlg("dSign",'data-t="sign"',`<p class="note" data-t="signP"></p><div id="sb"><canvas id="sc"></canvas><img id="sg" alt="" draggable="false"></div><label class="f"><span data-t="szL"></span><input type="range" id="sz" min="8" max="70" value="28"></label><div class="row">${B("sNew","again")}${B("sOk","apply","go")}</div><p class="note" data-t="signN"></p>`)+
dlg("dExpt",'data-t="exp"',`<label class="f"><span data-t="fname"></span><input id="eName" maxlength="80"></label><div class="f"><b class="note" data-t="qual"></b><div class="seg" id="eQ"></div></div><div class="row">${B("ePdf","pSave","go")}${B("eShare","share")}</div><div class="row">${B("eImg","sImg")}${window.NAT?B("ePrint","print"):""}</div><details id="eD"><summary data-t="more"></summary><label class="f"><span data-t="range"></span><input id="eRange" inputmode="text" maxlength="100"></label><label class="f"><span data-t="mark"></span><input id="eMark" maxlength="60"></label><label class="f"><span data-t="pass"></span><input id="ePass" type="password" autocomplete="new-password" maxlength="60"></label><p class="note" data-t="passN"></p><p class="note" data-t="qNote"></p><div class="row">${B("eLong","sLong")}${B("eOcr","ocr")}</div></details>`)+
dlg("dOcr",'data-t="ocr"',`<label class="f"><span data-t="tLang"></span><select id="oL"></select></label>${B("oGo","run","go")}<textarea id="ot" hidden></textarea><p class="note" id="oN" data-t="ocrN" hidden></p><div class="row" id="oB" hidden>${B("oCopy","copy")}${B("oWord","word")}</div>`)+
dlg("dVer",'data-t="kiem"',`<p style="margin:0" data-t="verI"></p>${B("vPick","verB","go")}<div id="vKq" style="display:grid;gap:12px" role="status"></div>`)+
dlg("dQr",'data-t="qr"',`<video id="qv" playsinline muted hidden></video><p class="note" id="qH" data-t="qrH" hidden></p>${B("qI","qrI")}<textarea id="qt" readonly hidden></textarea><div class="row" id="qB" hidden>${B("qCopy","copy")}<a class="go" id="qA" target="_blank" rel="noopener noreferrer" data-t="open" hidden></a></div>`)+
'<div id="cover" popover="manual" role="status"></div><input type="file" id="fVer" accept="image/jpeg,application/pdf,video/mp4" multiple hidden><input type="file" id="fShot" accept="image/*" capture="environment" hidden><input type="file" id="fImg" accept="image/*" multiple hidden><input type="file" id="fPdf" accept="application/pdf,image/*" multiple hidden><input type="file" id="fQr" accept="image/*" hidden>';
document.body.append(host);
host.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()}));

/* ---------- Tiện ích ---------- */
const{mk,jpg,turn,sortQ,isFull,FULL}=window.XL,png=c=>new Promise(ok=>c.toBlob(ok,"image/png"));
const bytes=async b=>new Uint8Array(await b.arrayBuffer());
const tick=()=>new Promise(r=>setTimeout(r,20));
const cover=t=>{const e=$("cover");if(t){e.textContent=t;try{e.showPopover()}catch{}}else try{e.hidePopover()}catch{}};
const work=async f=>{cover(tr("busy"));await tick();try{return await f()}catch(e){console.warn(e);window.NAT?.bao("handled","tools "+mode,e);toast(typeof e==="string"?tr(e):tr("fail"))}finally{cover()}};
const libs={},lib=u=>libs[u]||=new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>{delete libs[u];no(new Error(u))};document.head.append(s)});
const loadImg=async b=>createImageBitmap(b);
/* Việc nặng chạy ở luồng nền để giao diện không đứng. Không dựng được luồng nền thì chạy tại chỗ */
let wk=null,wOff=typeof Worker==="undefined"||typeof OffscreenCanvas==="undefined",wn=0;const wq=new Map;
function run(op,a,tr=[]){if(!wOff&&!wk)try{wk=new Worker("xuly.js");wk.onmessage=e=>{const{id,v,e:x}=e.data,w=wq.get(id);wq.delete(id);x===undefined?w?.ok(v):w?.no(new Error(x))};wk.onerror=e=>{e.preventDefault?.();wOff=true;wk=null;const all=[...wq.values()];wq.clear();for(const w of all)w.im?w.no(new Error("worker")):XL[w.op](w.a).then(w.ok,w.no)}}catch{wOff=true}
  if(wOff)return XL[op](a);return new Promise((ok,no)=>{const id=++wn;wq.set(id,{ok,no,op,a,im:tr.length});wk.postMessage({id,op,a},tr)})}

/* ---------- Tài liệu ---------- */
let doc=null,mode="doc",at=0;
const DB=new Promise(ok=>{try{const q=indexedDB.open("ghidau-tailieu",1);q.onupgradeneeded=()=>q.result.createObjectStore("d",{keyPath:"id"});q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}catch{ok(null)}});
const tx=async(m,f)=>{const d=await DB;if(!d)throw 0;return new Promise((ok,no)=>{const t=d.transaction("d",m),q=f(t.objectStore("d"));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const pad2=n=>String(n).padStart(2,"0"),stampName=()=>{const n=new Date;return`GhiDau_${n.getFullYear()}${pad2(n.getMonth()+1)}${pad2(n.getDate())}_${pad2(n.getHours())}${pad2(n.getMinutes())}`};
const fresh=()=>({id:window.GD.seqId(),name:stampName(),t:Date.now(),pages:[],src:{}});
/* Gộp các lần ghi liền nhau. Rời app hoặc đóng bảng thì ghi ngay */
let saveQ=Promise.resolve(),saveT=0,saveD=null;const flush=()=>{clearTimeout(saveT);const d=saveD;saveD=null;if(d?.pages.length){const used=new Set(d.pages.map(p=>p.s));for(const k in d.src)if(!used.has(k))delete d.src[k];const o={...d,pages:d.pages.map(({url,el,x,...p})=>p)};saveQ=saveQ.then(()=>tx("readwrite",s=>s.put(o))).catch(()=>{})}return saveQ};
const save=()=>{if(!doc?.pages.length)return;doc.t=Date.now();if(saveD&&saveD!==doc)flush();saveD=doc;clearTimeout(saveT);saveT=setTimeout(flush,700)};
document.addEventListener("visibilitychange",()=>document.hidden&&flush());
const pj=new Map;async function pdfjs(){await lib("lib/pdf.min.js");const L=window.pdfjsLib||window["pdfjs-dist/build/pdf"];L.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js";return L}
/* Tệp PDF gốc giữ dạng Blob; tài liệu lưu từ bản cũ là mảng byte */
const srcB=v=>v instanceof Blob?bytes(v):v.slice();
function openSrc(k){if(!pj.has(k)){const v=doc.src[k];pj.set(k,(async()=>{const L=await pdfjs();return L.getDocument({data:await srcB(v),isEvalSupported:false,enableXfa:false}).promise})())}return pj.get(k)}
const pjX=()=>{for(const d of pj.values())d.then(x=>x.destroy()).catch(()=>{});pj.clear();vc=null};
const crisp=c=>{c.imageSmoothingQuality="high";return c};
/* p.out là ảnh đã xử lý, nằm sẵn ở góc xoay p.or. Xoay chỉ đổi p.rot, không nén lại ảnh nên nhanh và không giảm chất lượng */
const lech=(p,rot=p.rot)=>(((rot-(p.or??p.rot))%360)+360)%360;
const small=(c,m)=>{const k=Math.min(1,m/Math.max(c.width,c.height));if(k===1)return c;const o=mk(c.width*k,c.height*k);crisp(o.getContext("2d")).drawImage(c,0,0,o.width,o.height);return o};
async function putSigns(p,c){for(const s of p.signs){const im=await loadImg(s.b),w=s.w*c.width;crisp(c.getContext("2d")).drawImage(im,s.x*c.width,s.y*c.height,w,w*im.height/im.width);im.close()}return c}
/* Vẽ trang như người dùng nhìn thấy, cạnh dài tối đa max */
async function draw(p,max,signs=true,rot=p.rot){let c;if(p.k==="img"){const im=await loadImg(p.out),k=Math.min(1,max/Math.max(im.width,im.height));c=mk(im.width*k,im.height*k);crisp(c.getContext("2d")).drawImage(im,0,0,c.width,c.height);im.close();c=turn(c,lech(p,rot))}
  else{const pg=await(await openSrc(p.s)).getPage(p.i+1),q=pg.rotate+rot,v0=pg.getViewport({scale:1,rotation:q}),v=pg.getViewport({scale:max/Math.max(v0.width,v0.height),rotation:q});c=mk(v.width,v.height);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;pg.cleanup()}
  return signs&&p.signs.length?putSigns(p,c):c}
/* Giữ trang đang xem trong bộ nhớ, nên xoay và chuyển qua lại không phải đọc lại ảnh */
let vc=null;const vKey=p=>p.out||p.s;
async function view(p){if(vc?.p!==p||vc.k!==vKey(p)){const rot=p.rot,k=vKey(p),c=await draw(p,1400,false,rot);vc={p,k,c,rot}}const c=turn(vc.c,p.rot-vc.rot);if(!p.signs.length)return c;const o=mk(c.width,c.height);o.getContext("2d").drawImage(c,0,0);return putSigns(p,o)}
const setTh=(p,b)=>{p.th=b;p.url&&URL.revokeObjectURL(p.url);p.url=null};
async function thumb(p){const rot=p.rot,b=await jpg(vc?.p===p&&vc.k===vKey(p)?small(await view(p),420):await draw(p,420),.8);if(p.rot===rot)setTh(p,b)}
async function build(p,scan,giu){const rot=p.rot,v=await run("page",{raw:p.raw,q:scan?null:p.q,f:p.f,rot,scan,giu});p.q=v.q;p.f=v.f;p.out=v.out;p.or=rot;setTh(p,v.th)}
const uOf=p=>p.th?p.url||=URL.createObjectURL(p.th):"";
async function addImg(f,scan,f0=scan?1:0,giu=false){const p={k:"img",raw:f,q:FULL(),f:f0,rot:0,signs:[]},d=doc;await build(p,scan,giu);d.pages.push(p);return p}
/* Mở PDF: hiện danh sách trang ngay, ảnh nhỏ vẽ dần phía sau */
async function addPdf(f){const k="s"+window.GD.seqId();doc.src[k]=f.slice(0,f.size,"application/pdf");let d;try{d=await openSrc(k)}catch{delete doc.src[k];pj.delete(k);throw"badPdf"}const ps=[];for(let i=0;i<d.numPages;i++)ps.push({k:"pdf",s:k,i,rot:0,signs:[]});await thumb(ps[0]);doc.pages.push(...ps)}
let thR=null;async function thumbs(){const d=doc;if(thR===d)return;thR=d;try{for(;;){const p=doc===d&&d.pages.find(p=>!p.th&&!p.x);if(!p)break;try{await thumb(p)}catch{p.x=1}if(doc!==d)return;if(p.el?.isConnected&&p.th)p.el.src=uOf(p);await tick()}if(doc===d)save()}finally{if(thR===d)thR=null}}
function docUI(){if(!doc)return;$("docT").textContent=`${tr(mode)}${doc.pages.length?` (${doc.pages.length})`:""}`;$("dHint").textContent=!doc.pages.length?tr("noPage"):mode==="idc"&&doc.pages.length===1?tr("backS"):"";$("dHint").hidden=!$("dHint").textContent;$("dHint").className=doc.pages.length?"note":"note trong";$("dExp").hidden=!doc.pages.length;
  $("pgs").replaceChildren(...doc.pages.map((p,i)=>{const b=document.createElement("button"),m=new Image,s=document.createElement("span");p.el=m;if(p.th)m.src=uOf(p);m.alt="";s.textContent=i+1;b.ariaLabel=`${tr("page")} ${i+1}`;b.append(m,s);b.onclick=()=>{at=i;pageUI();$("dPage").showModal()};return b}));thumbs()}
const changed=()=>{save();docUI()};
/* Ghép hai mặt thẻ lên một trang A4 đúng cỡ thật 85,6 mm */
async function joinCard(){const W=2480,H=3508,c=mk(W,H),x=crisp(c.getContext("2d"));x.fillStyle="#fff";x.fillRect(0,0,W,H);for(let i=0;i<2;i++){const im=await draw(doc.pages[i],1600),w=1011,h=Math.min(1100,w*im.height/im.width),ww=h*im.width/im.height;x.drawImage(im,(W-ww)/2,i?1900:700,ww,h)}
  const b=await jpg(c,.92),p={k:"img",raw:b,q:FULL(),f:0,rot:0,signs:[]};await build(p);doc.pages=[p,...doc.pages.slice(2)];mode="doc"}

/* ---------- Màn hình cắt ---------- */
let cp=null;
async function openCrop(p){const im0=await loadImg(p.raw),im=small(im0,1800);if(im!==im0)im0.close();cp={p,im,q:p.q.map(a=>[...a]),f:p.f};$("dCrop").showModal();const w=$("dCrop").querySelector(".body").clientWidth-36,h=innerHeight*.6,k=Math.min(w/im.width,h/im.height),r=Math.min(3,devicePixelRatio||1),c=$("cv");cp.w=im.width*k;cp.h=im.height*k;cp.r=r;c.width=cp.w*r;c.height=cp.h*r;c.style.width=cp.w+"px";c.style.height=cp.h+"px";cp.bg=mk(c.width,c.height);crisp(cp.bg.getContext("2d")).drawImage(im,0,0,c.width,c.height);cropUI();cropDraw()}
let cr=0;const cropSoon=()=>{cr||=requestAnimationFrame(()=>{cr=0;if(cp)cropDraw()})};
function cropUI(){btns($("cF"),[0,1,2,3].map(i=>[i,"f"+i]),()=>cp?.f,v=>{cp.f=v;cropUI()})}
function cropDraw(){const c=$("cv"),x=c.getContext("2d"),{w,h,r,q,im}=cp;x.setTransform(1,0,0,1,0,0);x.drawImage(cp.bg,0,0);x.setTransform(r,0,0,r,0,0);x.fillStyle="#24121280";x.beginPath();x.rect(0,0,w,h);q.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0]*w,p[1]*h));x.closePath();x.fill("evenodd");x.strokeStyle="#ff4b3a";x.lineWidth=2.5;x.beginPath();q.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0]*w,p[1]*h));x.closePath();x.stroke();
  for(const p of q){x.beginPath();x.arc(p[0]*w,p[1]*h,11,0,7);x.fillStyle="#fff";x.fill();x.stroke()}
  if(cp.d>=0){const p=q[cp.d],R=52,cx=p[0]<.5?w-R-8:R+8,cy=R+8,z=2.4;x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();x.fillStyle="#241212";x.fillRect(cx-R,cy-R,R*2,R*2);x.drawImage(im,cx-p[0]*w*z,cy-p[1]*h*z,w*z,h*z);x.restore();x.beginPath();x.arc(cx,cy,R,0,7);x.moveTo(cx-9,cy);x.lineTo(cx+9,cy);x.moveTo(cx,cy-9);x.lineTo(cx,cy+9);x.stroke()}}
{const c=$("cv"),pt=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]};
c.onpointerdown=e=>{const m=pt(e);let b=1e9;cp.q.forEach((p,i)=>{const d=Math.hypot((p[0]-m[0])*cp.w,(p[1]-m[1])*cp.h);if(d<b){b=d;cp.d=i}});cp.o=[cp.q[cp.d][0]-m[0],cp.q[cp.d][1]-m[1]];try{c.setPointerCapture(e.pointerId)}catch{}cropDraw()};
c.onpointermove=e=>{if(!cp||!(cp.d>=0))return;const m=pt(e);cp.q[cp.d]=[0,1].map(i=>Math.min(1,Math.max(0,m[i]+cp.o[i])));cropSoon()};
c.onpointerup=c.onpointercancel=()=>{if(cp){cp.d=-1;cropDraw()}}}
$("cAuto").onclick=()=>work(async()=>{const q=await run("quad",{raw:cp.p.raw});if(!cp)return;if(!q)return toast(tr("none"));cp.q=q;cropDraw()});$("cAll").onclick=()=>{cp.q=FULL();cropDraw()};
$("cOk").onclick=()=>work(async()=>{const{p,q,f}=cp,s=sortQ(q),nq=isFull(s)?FULL():s,same=f===p.f&&JSON.stringify(nq)===JSON.stringify(p.q);if(!same){p.q=nq;p.f=f;p.signs=[];await build(p)}const quet=cp.quet;$("dCrop").close();if(mode==="idc"&&doc.pages.length>=2)await joinCard();changed();if($("dPage").open)pageUI();else if(quet)sauCat()});
$("dCrop").addEventListener("close",()=>{cp?.im.close?.();cp=null});

/* ---------- Từng trang ---------- */
function pageUI(){const p=doc.pages[at],n=doc.pages.length;if(!p)return $("dPage").close();$("ppT").textContent=`${tr("page")} ${at+1}/${n}`;$("pCrop").hidden=p.k!=="img";$("pUnsign").hidden=!p.signs.length;$("pUp").hidden=!at;$("pDown").hidden=at>=n-1;$("pPrev").disabled=!at;$("pNext").disabled=at>=n-1;$("pPrev").hidden=$("pNext").hidden=n<2;showP(p)}
const ppSet=c=>{const e=$("pp");e.width=c.width;e.height=c.height;e.getContext("2d").drawImage(c,0,0)};
async function showP(p){const now=()=>doc?.pages[at]===p;try{if(vc?.p!==p&&p.th){const im=await loadImg(p.th);if(now()&&vc?.p!==p)ppSet(im);im.close()}const c=await view(p);if(now())ppSet(c)}catch(e){console.warn(e)}}
$("pCrop").onclick=()=>work(()=>openCrop(doc.pages[at]));
/* Xoay: hiện ngay, ảnh nhỏ cập nhật sau khi ngừng bấm */
const rT=new Map;$("pRot").onclick=async()=>{const p=doc.pages[at];p.rot=(p.rot+90)%360;if(p.signs.length){p.signs=[];$("pUnsign").hidden=true;toast(tr("signL"))}showP(p);clearTimeout(rT.get(p));rT.set(p,setTimeout(async()=>{rT.delete(p);try{await thumb(p)}catch{}if(p.el?.isConnected)p.el.src=uOf(p);save()},250));save()};
const go=d=>{if(doc.pages[at+d]){at+=d;pageUI()}};$("pPrev").onclick=()=>go(-1);$("pNext").onclick=()=>go(1);
{let x0=null,y0;const c=$("pp");c.onpointerdown=e=>{x0=e.clientX;y0=e.clientY};c.onpointerup=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>50&&Math.abs(d)>2*Math.abs(e.clientY-y0))go(d<0?1:-1)};c.onpointercancel=()=>x0=null}
const move=d=>{const a=doc.pages;[a[at],a[at+d]]=[a[at+d],a[at]];at+=d;changed();pageUI()};$("pUp").onclick=()=>move(-1);$("pDown").onclick=()=>move(1);
$("pDel").onclick=()=>{doc.pages.splice(at,1);if(!doc.pages.length)tx("readwrite",s=>s.delete(doc.id)).catch(()=>{});at=Math.min(at,doc.pages.length-1);changed();doc.pages.length?pageUI():$("dPage").close()};
$("pUnsign").onclick=()=>work(async()=>{const p=doc.pages[at];p.signs=[];await thumb(p);changed();pageUI()});

/* ---------- Ký tên ---------- */
let strokes=[],sig=null,sp={x:.55,y:.75,w:.28};
function padDraw(){const c=$("pad"),r=devicePixelRatio||1;if(c.width!==c.clientWidth*r){c.width=c.clientWidth*r;c.height=c.clientHeight*r}const x=c.getContext("2d");x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,c.width,c.height);ink(x,strokes)}
function ink(x,ss){x.strokeStyle=x.fillStyle="#12226e";x.lineCap=x.lineJoin="round";x.lineWidth=3;for(const s of ss){x.beginPath();if(s.length<2){x.arc(s[0][0],s[0][1],2,0,7);x.fill();continue}x.moveTo(...s[0]);for(let i=1;i<s.length-1;i++)x.quadraticCurveTo(...s[i],(s[i][0]+s[i+1][0])/2,(s[i][1]+s[i+1][1])/2);x.lineTo(...s.at(-1));x.stroke()}}
{const c=$("pad"),pt=e=>{const b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};let on=false;c.onpointerdown=e=>{on=true;try{c.setPointerCapture(e.pointerId)}catch{}strokes.push([pt(e)]);padDraw()};c.onpointermove=e=>{if(on){strokes.at(-1).push(pt(e));padDraw()}};c.onpointerup=c.onpointercancel=()=>on=false}
$("padX").onclick=()=>{strokes=[];padDraw()};
const openPad=()=>{strokes=[];$("dPad").showModal();padDraw()};
$("padOk").onclick=()=>work(async()=>{const a=strokes.flat();if(!a.length)return;const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),x0=Math.min(...xs)-5,y0=Math.min(...ys)-5,w=Math.max(...xs)-x0+5,h=Math.max(...ys)-y0+5,c=mk(w*3,h*3),x=c.getContext("2d");x.scale(3,3);x.translate(-x0,-y0);ink(x,strokes);sig=c.toDataURL("image/png");window.GD.store.set("ghidau.sign",sig);$("dPad").close();await openSign()});
async function openSign(){const p=doc.pages[at];sig||=window.GD.store.get("ghidau.sign",null);if(!sig)return openPad();if(!$("dSign").open)$("dSign").showModal();const mw=$("dSign").querySelector(".body").clientWidth-36,c0=await view(p),k=Math.min(mw/c0.width,innerHeight*.55/c0.height),c=$("sc");c.width=c0.width;c.height=c0.height;c.style.width=c0.width*k+"px";c.style.height=c0.height*k+"px";c.getContext("2d").drawImage(c0,0,0);const g=$("sg");g.src=sig;await g.decode();sp={x:.55,y:.72,w:+$("sz").value/100};placeSig()}
function placeSig(){const b=$("sc"),W=b.clientWidth,H=b.clientHeight,g=$("sg"),h=sp.w*W*g.naturalHeight/g.naturalWidth;sp.x=Math.max(0,Math.min(1-sp.w,sp.x));sp.y=Math.max(0,Math.min(1-h/H,sp.y));g.style.width=sp.w*W+"px";g.style.left=sp.x*W+"px";g.style.top=sp.y*H+"px"}
{const g=$("sg");let o=null;g.onpointerdown=e=>{e.preventDefault();o=[e.clientX,e.clientY,sp.x,sp.y];try{g.setPointerCapture(e.pointerId)}catch{}};g.onpointermove=e=>{if(!o)return;sp.x=o[2]+(e.clientX-o[0])/$("sc").clientWidth;sp.y=o[3]+(e.clientY-o[1])/$("sc").clientHeight;placeSig()};g.onpointerup=g.onpointercancel=()=>o=null}
$("sz").oninput=()=>{sp.w=+$("sz").value/100;placeSig()};$("sNew").onclick=openPad;$("pSign").onclick=()=>work(openSign);
$("sOk").onclick=()=>work(async()=>{const p=doc.pages[at],c=mk($("sg").naturalWidth,$("sg").naturalHeight);c.getContext("2d").drawImage($("sg"),0,0);p.signs.push({x:sp.x,y:sp.y,w:sp.w,b:await png(c)});await thumb(p);$("dSign").close();changed();if($("dPage").open)pageUI()});

/* ---------- Xuất ---------- */
let eq=0;const eqUI=()=>btns($("eQ"),[0,1,2].map(i=>[i,"q"+i]),()=>eq,v=>{eq=v;eqUI()});
function picked(){const s=$("eRange").value.trim(),n=doc.pages.length;if(!s)return doc.pages;const o=[];for(const t of s.split(/[,;\s]+/).filter(Boolean)){const m=t.match(/^(\d+)(?:[-–](\d+))?$/);if(!m)throw"badRange";let a=+m[1],b=+(m[2]||a);if(a<1||b<1||a>n||b>n)throw"badRange";for(const d=a<=b?1:-1;;a+=d){o.push(doc.pages[a-1]);if(a===b)break}}return o}
const fname=()=>($("eName").value.trim()||stampName()).replace(/[\\/:*?"<>|#&']+/g," ").trim();
/* Lớp chữ mờ trong suốt, cùng tỉ lệ với trang */
function markCanvas(w,h,t){const k=1400/Math.max(w,h),c=mk(w*k,h*k),x=c.getContext("2d"),W=c.width,H=c.height,z=W*.05;x.font=`700 ${z}px ${FF}`;x.fillStyle="#d4291c";x.globalAlpha=.17;x.translate(W/2,H/2);x.rotate(-Math.PI/6);const tw=x.measureText(t).width+z*2.5,R=Math.hypot(W,H)/2;for(let y=-R,r=0;y<R;y+=z*4.2,r++)for(let a=-R-(r%2)*tw/2;a<R;a+=tw)x.fillText(t,a,y);return c}
async function makePdf(){await lib("lib/pdf-lib.min.js");const{PDFDocument,degrees}=window.PDFLib,ps=picked(),out=await PDFDocument.create(),mark=$("eMark").value.trim(),pass=$("ePass").value,cache={},mc={},ec=new Map,png1=b=>{if(!ec.has(b))ec.set(b,bytes(b).then(x=>out.embedPng(x)));return ec.get(b)};out.setTitle(fname());out.setCreator("Ghi Dấu");
  const ov=async(pg,rot,box,b,x,y,w,h)=>{const im=await png1(b);const{x:X0,y:Y0,width:PW,height:PH}=box;let ax,ay;if(rot===0){ax=x;ay=PH-y-h}else if(rot===90){ax=y+h;ay=x}else if(rot===180){ax=PW-x;ay=y+h}else{ax=PW-y-h;ay=PH-x}pg.drawImage(im,{x:X0+ax,y:Y0+ay,width:w,height:h,rotate:degrees(rot)})};
  for(let n=0;n<ps.length;n++){const p=ps[n];if(n%8===0||eq){cover(`${tr("busy")} ${n+1}/${ps.length}`);await tick()}let pg,rot=0,box,vw,vh,ix=0,iy=0,iw,ih;
    if(p.k==="pdf"&&!eq){cache[p.s]||=await PDFDocument.load(await srcB(doc.src[p.s]),{updateMetadata:false,parseSpeed:Infinity});[pg]=await out.copyPages(cache[p.s],[p.i]);out.addPage(pg);rot=(((pg.getRotation().angle+p.rot)%360)+360)%360;pg.setRotation(degrees(rot));box=pg.getCropBox();[vw,vh]=rot%180?[box.height,box.width]:[box.width,box.height];iw=vw;ih=vh}
    else{const c=eq||p.signs.length||p.k==="pdf"?await draw(p,eq===2?1100:eq===1?1650:3000):null,b=c?await jpg(c,eq===2?.55:eq===1?.68:.9):p.out,im=await out.embedJpg(await bytes(b));if(!c)rot=lech(p);let A=[595.28,841.89];if(im.width>im.height*1.05)A=[841.89,595.28];
      if(p.k==="pdf"){const v=(await(await openSrc(p.s)).getPage(p.i+1));const r=v.getViewport({scale:1,rotation:v.rotate+p.rot});A=[r.width,r.height]}
      const k=Math.min(A[0]/im.width,A[1]/im.height);pg=out.addPage(A);if(rot)pg.setRotation(degrees(rot));iw=im.width*k;ih=im.height*k;ix=(A[0]-iw)/2;iy=(A[1]-ih)/2;pg.drawImage(im,{x:ix,y:iy,width:iw,height:ih});box={x:0,y:0,width:A[0],height:A[1]};[vw,vh]=rot%180?[A[1],A[0]]:A}
    if(p.k==="pdf"&&!eq)for(const s of p.signs){const im=await loadImg(s.b),w=s.w*iw;await ov(pg,rot,box,s.b,s.x*iw,s.y*ih,w,w*im.height/im.width);im.close()}
    if(mark){const k=`${Math.round(vw)}x${Math.round(vh)}`;mc[k]||=await png(markCanvas(vw,vh,mark));await ov(pg,rot,box,mc[k],0,0,vw,vh)}}
  if(pass)out.encrypt({userPassword:pass,ownerPassword:crypto.randomUUID(),permissions:{printing:"highResolution",copying:true,modifying:true,annotating:true,fillingForms:true,contentAccessibility:true,documentAssembly:true}});
  return new Blob([await out.save({objectsPerTick:500})],{type:"application/pdf"})}
$("ePdf").onclick=()=>work(async()=>{const b=await makePdf();cover();await saveFile(b,fname()+".pdf")});
if(window.NAT)$("ePrint").onclick=()=>work(async()=>{const p=$("ePass").value;$("ePass").value="";let b;try{b=await makePdf()}finally{$("ePass").value=p}cover();await window.NAT.print(b,fname()+".pdf")});
$("eShare").onclick=()=>work(async()=>{const b=await makePdf();cover();await shareFile(b,fname()+".pdf")});
const withMark=c=>{const t=$("eMark").value.trim();if(t){const m=markCanvas(c.width,c.height,t);c.getContext("2d").drawImage(m,0,0,c.width,c.height)}return c};
/* Trang quét chưa ký, chưa đóng chữ mờ thì lấy thẳng ảnh đã có, không nén lại */
const pageJpg=async p=>!eq&&p.k==="img"&&!p.signs.length&&!lech(p)&&!$("eMark").value.trim()?p.out:jpg(withMark(await draw(p,[2400,1650,1100][eq])),eq?.7:.9);
$("eImg").onclick=()=>work(async()=>{const ps=picked(),fs=[],n=ps.length,nm=i=>`${fname()}${n>1?"_"+(i+1):""}.jpg`,dem=i=>n>1&&cover(`${tr("busy")} ${i+1}/${n}`);
  if(window.NAT){for(let i=0;i<n;i++){dem(i);await window.NAT.save(await pageJpg(ps[i]),nm(i),st.folder)}cover();return toast(tr("saved"))}
  for(let i=0;i<n;i++){dem(i);await tick();fs.push([nm(i),await pageJpg(ps[i])])}cover();n===1?await saveFile(fs[0][1],fs[0][0]):await saveFile(await zip(fs,"application/zip"),fname()+".zip")});
$("eLong").onclick=()=>work(async()=>{const ps=picked(),W=Math.min(1240,Math.floor(1.1e7/ps.length/1000)*100||400),cs=[];let H=0;for(const p of ps){const c0=await draw(p,1754),c=mk(W,W*c0.height/c0.width);crisp(c.getContext("2d")).drawImage(c0,0,0,c.width,c.height);cs.push(withMark(c));H+=c.height}const k=Math.min(1,16000/H,Math.sqrt(3.2e7/(W*H))),o=mk(W*k,H*k),x=crisp(o.getContext("2d"));let y=0;for(const c of cs){x.drawImage(c,0,y,W*k,c.height*k);y+=c.height*k}const b=await jpg(o,.85);cover();await saveFile(b,fname()+"_dai.jpg")});
/* Tệp zip không nén, đủ dùng cho ảnh JPEG và Word */
const CT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
async function zip(fs,type){const en=new TextEncoder,ps=[],cd=[];let off=0;for(const[n,b]of fs){const d=typeof b==="string"?en.encode(b):await bytes(b),nm=en.encode(n);let c=~0>>>0;for(let i=0;i<d.length;i++)c=CT[(c^d[i])&255]^(c>>>8);c=~c>>>0;const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x504b0304);h.setUint16(4,20,1);h.setUint16(6,0x800,1);h.setUint16(12,0x21,1);h.setUint32(14,c,1);h.setUint32(18,d.length,1);h.setUint32(22,d.length,1);h.setUint16(26,nm.length,1);
    const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x504b0102);e.setUint16(4,20,1);e.setUint16(6,20,1);e.setUint16(8,0x800,1);e.setUint16(14,0x21,1);e.setUint32(16,c,1);e.setUint32(20,d.length,1);e.setUint32(24,d.length,1);e.setUint16(28,nm.length,1);e.setUint32(42,off,1);ps.push(h,nm,d);cd.push(e,nm);off+=30+nm.length+d.length}
  const z=cd.reduce((s,x)=>s+x.byteLength,0),t=new DataView(new ArrayBuffer(22));t.setUint32(0,0x504b0506);t.setUint16(8,fs.length,1);t.setUint16(10,fs.length,1);t.setUint32(12,z,1);t.setUint32(16,off,1);return new Blob([...ps,...cd,t],{type})}

/* ---------- Đọc chữ ---------- */
const OL={vi:"vie",en:"eng",zh:"chi_sim",ko:"kor",ja:"jpn",th:"tha",id:"ind",es:"spa"};let ow=null,owL="",ocrPages=[];
async function reader(l){if(owL===l&&ow)return ow;ow?.terminate();ow=null;await lib("lib/ocr/tesseract.min.js");const r=await fetch(`lib/ocr/${OL[l]}.txt`);if(!r.ok)throw 0;const s=atob((await r.text()).trim()),d=new Uint8Array(s.length);for(let i=0;i<s.length;i++)d[i]=s.charCodeAt(i);
  const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]));const base=new URL("lib/ocr/",document.baseURI).href;ow=await Promise.race([new Promise((_,no)=>setTimeout(()=>no(new Error("ocr")),60000)),window.Tesseract.createWorker([{code:OL[l],data:d}],1,{workerPath:base+"worker.min.js",corePath:base+(simd?"tesseract-core-simd-lstm.wasm.js":"tesseract-core-lstm.wasm.js"),errorHandler:e=>console.warn(e),workerBlobURL:false,cacheMethod:"none",gzip:true,logger:m=>{if(m.status==="recognizing text")cover(`${tr("busy")} ${Math.round(m.progress*100)}%`)}})]);owL=l;return ow}
function openOcr(ps){ocrPages=ps;$("ot").hidden=$("oN").hidden=$("oB").hidden=true;$("oL").value=st.lang;$("dOcr").showModal()}
$("oGo").onclick=()=>work(async()=>{const w=await reader($("oL").value),o=[];for(const p of ocrPages){const c=await draw(p,2400),x=c.getContext("2d"),e=Math.round(c.width*.012);x.strokeStyle="#fff";x.lineWidth=e*2;x.strokeRect(0,0,c.width,c.height);const r=await w.recognize(c);o.push(r.data.text.trim())}const t=o.join("\n\n").trim();if(!t)return toast(tr("none"));$("ot").value=t;$("ot").hidden=$("oN").hidden=$("oB").hidden=false});
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast(tr("copied"))}catch{toast(tr("fail"))}};
$("oCopy").onclick=()=>copy($("ot").value);
$("oWord").onclick=()=>work(async()=>{const x=s=>s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',b=$("ot").value.split("\n").map(l=>`<w:p><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="26"/></w:rPr><w:t xml:space="preserve">${x(l)}</w:t></w:r></w:p>`).join("");
  const z=await zip([["[Content_Types].xml",H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],["_rels/.rels",H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],["word/document.xml",H+`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`]],"application/vnd.openxmlformats-officedocument.wordprocessingml.document");cover();await saveFile(z,(doc?.name||stampName())+".docx")});

/* ---------- Mã QR ---------- */
let qs=null;const qStop=()=>{const c=qs;qs=null;c?.xong();$("qv").srcObject=null;$("qv").hidden=$("qH").hidden=true};
function readQr(src,w,h){const k=Math.min(1,1000/Math.max(w,h)),c=mk(w*k,h*k),x=c.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height);return window.jsQR(d.data,d.width,d.height)?.data||""}
function qShow(t){qStop();$("qt").value=t;$("qt").hidden=$("qB").hidden=false;const ok=/^https?:\/\/\S+$/i.test(t.trim());$("qA").hidden=!ok;if(ok)$("qA").href=t.trim();else $("qA").removeAttribute("href")}
async function openQr(){$("qt").hidden=$("qB").hidden=true;$("dQr").showModal();await lib("lib/jsQR.js");try{if(!navigator.mediaDevices?.getUserMedia)return;const s=await window.GD.camSau();if(!$("dQr").open)return s.xong();qs=s;const v=$("qv");v.srcObject=s.luong();v.hidden=$("qH").hidden=false;await v.play();const loop=()=>{if(qs!==s)return;if(v.videoWidth){const t=readQr(v,v.videoWidth,v.videoHeight);if(t)return qShow(t)}setTimeout(loop,180)};loop()}catch{qStop()}}
$("dQr").addEventListener("close",qStop);$("qI").onclick=()=>$("fQr").click();$("qCopy").onclick=()=>copy($("qt").value);
$("vPick").onclick=()=>$("fVer").click();$("fVer").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(fs.length)work(async()=>{const o=[];for(const f of fs)o.push(XT.the(await XT.kiem(f).catch(()=>({kq:"loi"})),f.name,st.lang));$("vKq").replaceChildren(...o);o[0].scrollIntoView({block:"nearest"})})};
$("fQr").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)work(async()=>{await lib("lib/jsQR.js");const im=await loadImg(f),t=readQr(im,im.width,im.height);im.close();t?qShow(t):toast(tr("none"))})};

/* ---------- Danh mục công cụ ---------- */
const G0=["doc","idc","ocr","qr"],G1=["i2p","merge","order","sign","mark","lock","comp","p2i","long"];
function start(k){if(k==="kiem"){$("vKq").replaceChildren();return $("dVer").showModal()}if(k==="qr")return openQr();mode=k;doc=fresh();pjX();docUI();$("dDoc").showModal();if(["doc","idc","ocr"].includes(k))return openCam();(k==="i2p"?$("fImg"):$("fPdf")).click()}
for(const[h,g]of[["tl0",G0],["tl1",G1],["tl2",["kiem"]]])$(h).replaceChildren(...g.map(k=>{const b=document.createElement("button");b.dataset.k=k;b.innerHTML=`<span class="ph">${svg(k)}</span><b data-t="${k}"></b><svg class="i" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg><small data-t="${k}_"></small>`;b.onclick=()=>start(k);return b}));
async function recents(){let a=[];try{a=(await tx("readonly",s=>s.getAll())).sort((x,y)=>y.t-x.t)}catch{}$("rcH").hidden=!a.length;$("rcs").replaceChildren(...a.map(d=>{const r=document.createElement("div"),b=document.createElement("button"),m=new Image,t=document.createElement("span"),n=document.createElement("b"),i=document.createElement("span"),x=document.createElement("button");r.className="rc";m.alt="";if(d.pages[0].th){const u=URL.createObjectURL(d.pages[0].th);m.onload=()=>URL.revokeObjectURL(u);m.src=u}n.textContent=d.name;i.className="note";i.textContent=`${window.GD.day(new Date(d.t))}, ${tr("page")}: ${d.pages.length}`;t.append(n,i);b.append(m,t);b.onclick=()=>{doc=d;for(const p of d.pages)if(p.k==="img")p.or??=p.rot;mode="doc";pjX();docUI();$("dDoc").showModal()};
  x.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>';x.ariaLabel=tr("del");let arm=false;x.onclick=async()=>{if(!arm){arm=true;x.style.color="var(--redink)";return toast(tr("del2"))}await tx("readwrite",s=>s.delete(d.id)).catch(()=>{});recents()};r.append(b,x);return r}))}
window.CC={ic,start,moDanhMuc(){$("dTools").showModal();recents()}};
$("dDoc").addEventListener("close",()=>flush().then(recents));
function openExp(){if(!$("eName").value||$("eName").dataset.d!=doc.id){$("eName").value=doc.name;$("eName").dataset.d=doc.id;$("eRange").value=$("ePass").value=$("eMark").value="";eq=mode==="comp"?1:0}eqUI();$("eShare").hidden=!window.GD.canShare;const f={order:"eRange",mark:"eMark",lock:"ePass"}[mode];$("eD").open=!!f||mode==="long"||!!($("eRange").value||$("eMark").value||$("ePass").value);$("dExpt").showModal();if(f)$(f).focus()}
$("dExp").onclick=openExp;$("eName").onchange=()=>{doc.name=fname();save()};$("eOcr").onclick=()=>{try{openOcr(picked())}catch(e){toast(tr(e))}};
$("dShot").onclick=()=>openCam();$("dImg").onclick=()=>$("fImg").click();$("dFile").onclick=()=>$("fPdf").click();
/* Sau khi nạp tệp, đưa thẳng tới bước tiếp theo của công cụ đã chọn */
const next=()=>{if(!doc.pages.length)return;if(mode==="sign"&&doc.pages.length===1){at=0;pageUI();$("dPage").showModal();return openSign()}if(["mark","lock","comp","p2i","long"].includes(mode))openExp();if(mode==="ocr")openOcr(doc.pages)};
const f0=()=>mode==="idc"?0:1;
$("fShot").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f){$("dCam").close();work(()=>motAnh(f))}};
$("fImg").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(!fs.length)return;$("dCam").close();const scan=["doc","ocr","idc"].includes(mode);if(scan&&fs.length===1&&mode!=="idc")return work(()=>motAnh(fs[0]));work(async()=>{for(let i=0;i<fs.length;i++){cover(`${tr("busy")} ${i+1}/${fs.length}`);await addImg(fs[i],scan,scan?f0():0,mode==="idc")}if(mode==="idc"&&doc.pages.length>=2)await joinCard();changed();next()})};
/* Một ảnh: tìm mép, cho chỉnh, rồi thành tài liệu */
async function motAnh(f){const p=await addImg(f,true,f0(),true);changed();at=doc.pages.length-1;await openCrop(p);cp.quet=1}
/* Sau khi chỉnh mép ảnh vừa quét: thẻ thì chụp tiếp mặt sau, tài liệu một trang thì mở luôn bảng lưu */
function sauCat(){if(mode==="idc"&&doc.pages.length===1)return openCam();if(mode==="doc"&&doc.pages.length===1)openExp()}

/* ---------- Camera quét ---------- */
let cam=null,hang=[],cho=0,cLo=false;const loat=()=>mode!=="idc"&&window.GD.store.get("ghidau.quet",0)===1;
function camUI(){$("cM").hidden=mode==="idc";btns($("cM"),[[0,"one"],[1,"many"]],()=>loat()?1:0,v=>{window.GD.store.set("ghidau.quet",v);camUI()});$("cM").querySelectorAll("button").forEach(b=>b.disabled=!!hang.length);$("cH").textContent=tr(mode==="idc"?doc.pages.length?"backS":"front":loat()?"manyH":"camH");
  const n=hang.length;$("cE").hidden=!n;$("cI").hidden=!!n;if(n){$("cE").querySelector("span").textContent=`${tr("fin")} (${n})`;const i=$("cE").querySelector("img"),p=hang.findLast?.(h=>h.u)||hang.find(h=>h.u);i.hidden=!p;if(p&&p.u!==i.src)i.src=p.u}}
async function openCam(){$("cS").ariaLabel=tr("shotP");$("cI").ariaLabel=tr("addI");hang=[];cho=0;camUI();$("cQ").firstChild.removeAttribute("points");$("dCam").showModal();$("cS").disabled=true;try{const c=await window.GD.camSau();if(!$("dCam").open)return c.xong();cam=c;await gan();soi(c)}catch{$("dCam").close();$("fShot").click()}}
/* Dùng chung một luồng camera sau với màn hình chụp, vì nhiều máy không mở được hai luồng cùng lúc */
async function gan(){const v=$("cV"),s=cam?.luong();if(!s)return;v.srcObject=s;await v.play();$("cS").disabled=false;$("cL").hidden=!s.getVideoTracks()[0]?.getCapabilities?.().torch;$("cL").classList.remove("on");cLo=false}
addEventListener("ghidaucam",()=>{if(cam)gan().catch(()=>{})});
$("dCam").addEventListener("close",()=>{const c=cam;cam=null;$("cV").srcObject=null;if(cLo){cLo=false;c?.luong()?.getVideoTracks()[0].applyConstraints({advanced:[{torch:false}]}).catch(()=>{})}c?.xong();for(const h of hang)h.u&&URL.revokeObjectURL(h.u)});
$("cL").onclick=async()=>{try{cLo=!cLo;await cam.luong().getVideoTracks()[0].applyConstraints({advanced:[{torch:cLo}]});$("cL").classList.toggle("on",cLo)}catch{cLo=false}};
$("cI").onclick=()=>$("fImg").click();
/* Vẽ viền mép giấy khi ngắm. Đang xử lý ảnh vừa chụp thì tạm nghỉ */
async function soi(c){const v=$("cV"),g=$("cQ").firstChild;let mat=0;while(cam===c){if(v.videoWidth&&!cho&&!wOff&&!document.hidden){const w=v.videoWidth,h=v.videoHeight,k=320/Math.max(w,h),a=v.clientWidth,b=v.clientHeight,z=Math.min(a/w,b/h),q0=$("cQ").style;q0.width=w*z+"px";q0.height=h*z+"px";q0.left=(a-w*z)/2+"px";q0.top=(b-h*z)/2+"px";
    try{const im=await createImageBitmap(v,{resizeWidth:Math.round(w*k),resizeHeight:Math.round(h*k)}),q=await run("quad",{im},[im]);if(q){mat=0;g.setAttribute("points",q.map(p=>p.join()).join(" "));g.style.opacity=1}else if(++mat>3)g.style.opacity=0}catch{}}await new Promise(r=>setTimeout(r,220))}}
/* Giữ khung hình ngay lúc bấm. Camera chỉ trả khung nhỏ thì chụp thêm ảnh tĩnh nét hơn; ảnh tĩnh hỏng, chậm hay camera đã tắt thì dùng khung hình đã giữ */
const thap=()=>Math.max($("cV").videoWidth,$("cV").videoHeight)<1900&&!!window.ImageCapture;
async function khung(){const v=$("cV"),t=cam.luong().getVideoTracks()[0],net=thap(),c=mk(v.videoWidth,v.videoHeight);c.getContext("2d").drawImage(v,0,0);if(net)try{const b=await Promise.race([window.GD.chupTinh(t),new Promise((_,no)=>setTimeout(no,2500))]);if(b?.size&&t.readyState==="live")return b}catch{}return jpg(c,.92)}
/* Hàng loạt: mỗi lần bấm giữ ngay khung hình lúc đó, nén và xử lý phía sau, nên bấm nhanh không mất trang */
let dangC=false;$("cS").onclick=async()=>{if(dangC||!cam)return;$("cW").animate?.([{opacity:.15},{opacity:1}],{duration:180});
  if(!loat()){if(!$("cV").videoWidth)return;dangC=true;$("cS").disabled=true;try{const f=await khung();if(!$("dCam").open)return;$("dCam").close();work(()=>motAnh(f))}catch(e){console.warn(e);toast(tr("fail"))}finally{dangC=false;$("cS").disabled=!cam}return}
  if(!$("cV").videoWidth)return;const h={u:""};hang.push(h);cho++;const k=khung();camUI();if(thap()){$("cS").disabled=dangC=true;k.catch(()=>{}).finally(()=>{dangC=false;$("cS").disabled=!cam})}h.p=k.then(async f=>{if(hang.includes(h)){h.u=URL.createObjectURL(f);camUI()}const v=await run("page",{raw:f,scan:true,f:1});return{k:"img",raw:f,q:v.q,f:v.f,rot:0,or:0,signs:[],out:v.out,th:v.th}}).catch(e=>{window.NAT?.bao("handled","tools quet",e);return null}).finally(()=>cho--)};
/* Đóng bằng nút X hay Quay lại khi đã chụp hàng loạt vẫn giữ ảnh đã chụp */
const gom=()=>{const hs=hang;hang=[];if(!hs.length)return;const d=doc;work(async()=>{const ps=[];for(let i=0;i<hs.length;i++){cover(`${tr("busy")} ${i+1}/${hs.length}`);const p=await hs[i].p;if(p)ps.push(p)}if(ps.length<hs.length)toast(tr("fail"));d.pages.push(...ps);if(doc===d){changed();next()}})};
$("cE").onclick=()=>$("dCam").close();$("dCam").addEventListener("close",gom);
$("fPdf").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(fs.length)work(async()=>{try{for(const f of fs)f.type==="application/pdf"||/\.pdf$/i.test(f.name)?await addPdf(f):await addImg(f,false)}finally{changed()}next()})};
$("dCrop").addEventListener("close",()=>{if(mode==="ocr"&&doc?.pages.length&&!$("dPage").open)openOcr(doc.pages)});
$("oL").replaceChildren(...LK.map(k=>{const o=document.createElement("option");o.value=k;o.textContent=LANG[k][0];return o}));
$("lang").addEventListener("change",()=>{docUI();recents()});
ui();
}
