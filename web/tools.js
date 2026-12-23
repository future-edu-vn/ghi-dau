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
const ic={doc:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 9h8M8 12h8M8 15h5"/>',idc:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c1-2 5-2 6 0M14 10h4M14 14h4"/>',ocr:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3M20 14v6h-6v-1"/>',i2p:'<rect x="3" y="3" width="13" height="13" rx="2"/><path d="m4 13 4-4 7 7M20 8v13H8"/>',merge:'<path d="M12 3v6m-3-3 3 3 3-3M12 21v-6m-3 3 3-3 3 3M4 12h16"/>',order:'<path d="M8 4v16m-3-3 3 3 3-3M16 20V4m-3 3 3-3 3 3"/>',sign:'<path d="M3 17c3 0 3-9 6-9s-1 9 2 9 2-5 4-5 1 5 3 5h3M3 21h18"/>',mark:'<path d="M5 3h10l4 4v14H5zM8 17l8-8M8 12l3-3M13 17l3-3"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',comp:'<path d="M4 4l5 5M9 5v4H5M20 4l-5 5M15 5v4h4M4 20l5-5M9 19v-4H5M20 20l-5-5M15 19v-4h4"/>',p2i:'<path d="M5 3h9l5 5v13H5zM8 18l3-4 2 2 3-3"/><circle cx="9" cy="10" r="1"/>',long:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 7h4M10 11h4M10 15h4"/>'};
const svg=k=>`<svg class="i" viewBox="0 0 24 24">${ic[k]}</svg>`,X='<button data-x data-a="close"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
const dlg=(id,title,body,cls="full")=>`<dialog id="${id}" class="${cls}"><div class="head"><h2 ${title}></h2>${X}</div><div class="body">${body}</div></dialog>`;
const B=(id,t,c="alt")=>`<button class="${c}" id="${id}" data-t="${t}"></button>`;
const host=document.createElement("div");host.innerHTML=`<style>
.tl{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:4px 16px}.tl button{display:grid;grid-template-columns:48px minmax(0,1fr) 20px;gap:0 14px;align-items:center;text-align:start;padding:8px 6px;font-size:16px;line-height:1.3}.tl button:active{background:var(--soft)}
.tl .ph{grid-row:span 2;width:48px;height:48px;border-radius:14px;background:var(--soft);color:var(--redink);display:grid}.tl b{font-weight:600;align-self:end}.tl small{font-size:14px;color:var(--mute);grid-column:2;align-self:start}.tl button>svg{grid-row:1/3;grid-column:3;width:18px;height:18px;color:var(--mute)}
.sec{font-size:17px;margin:8px 0 0}.rc{display:grid;grid-template-columns:48px minmax(0,1fr) 44px;gap:12px;align-items:center}.rc>button:first-child{display:contents;text-align:left}.rc img{width:48px;height:62px;object-fit:cover;border:1px solid var(--mute);border-radius:4px}.rc b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
#pgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}#pgs button{padding:0;display:grid;gap:4px;font-size:14px}#pgs img,#pgs i{width:100%;aspect-ratio:3/4;object-fit:contain;background:var(--soft);border-radius:6px;display:block}
#cv{display:block;margin:auto;touch-action:none;border-radius:4px}#pp{display:block;margin:auto;max-width:100%;max-height:56vh;box-shadow:0 0 0 1px var(--mute)}
#pad{width:100%;height:220px;background:#fff;border:1.500px solid var(--mute);border-radius:12px;touch-action:none;display:block}
#sb{position:relative;width:fit-content;margin:auto;touch-action:none;box-shadow:0 0 0 1px var(--mute)}#sb canvas{display:block}#sg{position:absolute;outline:2px dashed var(--red);cursor:move}
#qv{width:100%;max-height:52vh;object-fit:cover;border-radius:12px;background:#241212;display:block}#ot,#qt{width:100%;min-height:240px;font-size:16px;border:1.500px solid var(--mute);border-radius:12px;background:var(--bg);padding:12px}#qt{min-height:90px}
input[type=range]{width:100%;accent-color:var(--red);min-height:44px}a.go{border-radius:12px;min-height:44px;display:grid;place-items:center;text-decoration:none;flex:1 1 130px}
#cover{position:fixed;inset:0;margin:auto;width:fit-content;height:fit-content;border:0;border-radius:14px;background:var(--ink);color:var(--bg);padding:18px 26px;font-weight:600}#cover::backdrop{background:#24121266}
</style>`+
dlg("dTools",'data-t="tools"','<p style="margin:0" data-t="toolsI"></p><h3 class="sec" data-t="gScan"></h3><div class="tl" id="tl0"></div><h3 class="sec" data-t="gPdf"></h3><div class="tl" id="tl1"></div><h3 class="sec" id="rcH" data-t="recent"></h3><div id="rcs" style="display:grid;gap:12px"></div>')+
dlg("dDoc",'id="docT"',`<div class="row">${B("dShot","shotP")}${B("dImg","addI")}${B("dFile","addF")}</div><p class="note" id="dHint"></p><div id="pgs"></div>${B("dExp","exp","go")}`)+
dlg("dCrop",'data-t="crop"',`<canvas id="cv"></canvas><div class="row">${B("cAuto","auto")}${B("cAll","whole")}</div><div class="seg" id="cF"></div>${B("cOk","done","go")}`)+
dlg("dPage",'id="ppT"',`<img id="pp" alt=""><div class="row">${B("pCrop","crop")}${B("pRot","rot")}${B("pSign","sign")}${B("pUnsign","signX")}${B("pUp","up")}${B("pDown","down")}${B("pDel","del")}</div>`)+
dlg("dPad",'data-t="signH"',`<canvas id="pad"></canvas><div class="row">${B("padX","again")}${B("padOk","done","go")}</div><p class="note" data-t="signN"></p>`,"")+
dlg("dSign",'data-t="sign"',`<p class="note" data-t="signP"></p><div id="sb"><canvas id="sc"></canvas><img id="sg" alt="" draggable="false"></div><label class="f"><span data-t="szL"></span><input type="range" id="sz" min="8" max="70" value="28"></label><div class="row">${B("sNew","again")}${B("sOk","apply","go")}</div><p class="note" data-t="signN"></p>`)+
dlg("dExpt",'data-t="exp"',`<label class="f"><span data-t="fname"></span><input id="eName" maxlength="80"></label><label class="f"><span data-t="range"></span><input id="eRange" inputmode="text" maxlength="100"></label><div class="f"><b class="note" data-t="qual"></b><div class="seg" id="eQ"></div><p class="note" data-t="qNote"></p></div><label class="f"><span data-t="mark"></span><input id="eMark" maxlength="60"></label><label class="f"><span data-t="pass"></span><input id="ePass" type="password" autocomplete="new-password" maxlength="60"></label><p class="note" data-t="passN"></p><div class="row">${B("ePdf","pSave","go")}${B("eShare","share")}${window.NAT?B("ePrint","print"):""}</div><div class="row">${B("eImg","sImg")}${B("eLong","sLong")}${B("eOcr","ocr")}</div>`)+
dlg("dOcr",'data-t="ocr"',`<label class="f"><span data-t="tLang"></span><select id="oL"></select></label>${B("oGo","run","go")}<textarea id="ot" hidden></textarea><p class="note" id="oN" data-t="ocrN" hidden></p><div class="row" id="oB" hidden>${B("oCopy","copy")}${B("oWord","word")}</div>`)+
dlg("dQr",'data-t="qr"',`<video id="qv" playsinline muted hidden></video><p class="note" id="qH" data-t="qrH" hidden></p>${B("qI","qrI")}<textarea id="qt" readonly hidden></textarea><div class="row" id="qB" hidden>${B("qCopy","copy")}<a class="go" id="qA" target="_blank" rel="noopener noreferrer" data-t="open" hidden></a></div>`)+
'<div id="cover" popover="manual" role="status"></div><input type="file" id="fShot" accept="image/*" capture="environment" hidden><input type="file" id="fImg" accept="image/*" multiple hidden><input type="file" id="fPdf" accept="application/pdf,image/*" multiple hidden><input type="file" id="fQr" accept="image/*" hidden>';
document.body.append(host);
const tb=$("toolsB");
host.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close()}));

/* ---------- Tiện ích ---------- */
const mk=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const jpg=(c,q=.88)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(0),"image/jpeg",q)),png=c=>new Promise(ok=>c.toBlob(ok,"image/png"));
const bytes=async b=>new Uint8Array(await b.arrayBuffer());
const tick=()=>new Promise(r=>setTimeout(r,20));
const cover=t=>{const e=$("cover");if(t){e.textContent=t;try{e.showPopover()}catch{}}else try{e.hidePopover()}catch{}};
const work=async f=>{cover(tr("busy"));await tick();try{return await f()}catch(e){console.warn(e);window.NAT?.bao("handled","tools "+mode,e);toast(typeof e==="string"?tr(e):tr("fail"))}finally{cover()}};
const libs={},lib=u=>libs[u]||=new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>{delete libs[u];no(new Error(u))};document.head.append(s)});
const loadImg=async b=>createImageBitmap(b);

/* ---------- Tìm mép giấy ---------- */
function findQuad(im){const k=220/Math.max(im.width,im.height),W=Math.round(im.width*k),H=Math.round(im.height*k),c=mk(W,H),x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingQuality="high";x.filter="blur(1.2px)";x.drawImage(im,0,0,W,H);const d=x.getImageData(0,0,W,H).data;
  // Biên lấy theo kênh màu thay đổi mạnh nhất, để giấy trắng trên nền sáng màu vẫn thấy được
  const G=new Float32Array(W*H),A=new Float32Array(W*H);
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){let bg=0,bx=0,by=0;for(let q=0;q<3;q++){const p=(a,b)=>d[((j+b)*W+i+a)*4+q],gx=p(1,-1)+2*p(1,0)+p(1,1)-p(-1,-1)-2*p(-1,0)-p(-1,1),gy=p(-1,1)+2*p(0,1)+p(1,1)-p(-1,-1)-2*p(0,-1)-p(1,-1),g=Math.hypot(gx,gy);if(g>bg){bg=g;bx=gx;by=gy}}G[j*W+i]=bg;A[j*W+i]=Math.atan2(by,bx)}
  const sorted=Float32Array.from(G).sort(),th=Math.min(64,Math.max(32,sorted[Math.floor(sorted.length*.85)])),E=new Uint8Array(W*H);
  for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const n=j*W+i,g=G[n];if(g<th)continue;const a=A[n],dx=Math.round(Math.cos(a)),dy=Math.round(Math.sin(a));if(g>=G[n+dy*W+dx]&&g>=G[n-dy*W-dx])E[n]=1}
  const T=180,R=Math.ceil(Math.hypot(W,H)),acc=new Float32Array(T*(2*R+1)),co=[],si=[];for(let t=0;t<T;t++){co[t]=Math.cos(t*Math.PI/T);si[t]=Math.sin(t*Math.PI/T)}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=j*W+i;if(!E[n])continue;const t0=Math.round(A[n]*T/Math.PI);for(let q=-4;q<=4;q++){const t=((t0+q)%T+T)%T;acc[t*(2*R+1)+Math.round(i*co[t]+j*si[t])+R]++}}
  const V=[],Hh=[];for(let it=0;it<26;it++){let b=0,bi=0;for(let n=0;n<acc.length;n++)if(acc[n]>b){b=acc[n];bi=n}if(b<Math.min(W,H)*.12)break;const t=Math.floor(bi/(2*R+1)),r=bi%(2*R+1)-R;(t<45||t>135?V:Hh).push([t,r]);
    for(let a=-7;a<=7;a++){let tt=t+a,rr=r;if(tt<0){tt+=T;rr=-r}else if(tt>=T){tt-=T;rr=-r}for(let q=-6;q<=6;q++){const m=rr+q+R;if(m>=0&&m<=2*R)acc[tt*(2*R+1)+m]=0}}}
  const X=([t,r],[u,s])=>{const D=co[t]*si[u]-si[t]*co[u];return Math.abs(D)<.2?null:[(r*si[u]-s*si[t])/D,(s*co[t]-r*co[u])/D]};
  const sup=(a,b)=>{const n=Math.max(8,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])));let h=0;for(let i=0;i<=n;i++){const px=Math.round(a[0]+(b[0]-a[0])*i/n),py=Math.round(a[1]+(b[1]-a[1])*i/n);let ok=0;for(let q=-2;q<=2&&!ok;q++)for(let w=-2;w<=2;w++){const xx=px+w,yy=py+q;if(xx>=0&&yy>=0&&xx<W&&yy<H&&E[yy*W+xx]){ok=1;break}}h+=ok}return h/(n+1)};
  let best=null,bs=0;const mg=W*.03,inn=p=>p&&p[0]>-mg&&p[1]>-mg&&p[0]<W+mg&&p[1]<H+mg;
  for(let a=0;a<V.length;a++)for(let b=a+1;b<V.length;b++)for(let c=0;c<Hh.length;c++)for(let e=c+1;e<Hh.length;e++){let q=[X(V[a],Hh[c]),X(V[b],Hh[c]),X(V[b],Hh[e]),X(V[a],Hh[e])];if(!q.every(inn))continue;q=sortQ(q);const ar=area(q)/(W*H);if(ar<.12)continue;
    const L=[0,1,2,3].map(i=>Math.hypot(q[i][0]-q[(i+1)%4][0],q[i][1]-q[(i+1)%4][1]));if(Math.min(...L)<Math.min(W,H)*.2||L[0]/L[2]>2.2||L[2]/L[0]>2.2||L[1]/L[3]>2.2||L[3]/L[1]>2.2)continue;
    const s=[0,1,2,3].map(i=>sup(q[i],q[(i+1)%4])),mn=Math.min(...s),av=(s[0]+s[1]+s[2]+s[3])/4;if(mn<.45||av<.62)continue;const sc=(av*.6+mn*.4)*Math.pow(ar,.5);if(sc>bs){bs=sc;best=q}}
  return best&&best.map(([a,b])=>[Math.min(1,Math.max(0,(a+.5)/W)),Math.min(1,Math.max(0,(b+.5)/H))])}
const area=q=>Math.abs(q.reduce((s,p,i)=>{const n=q[(i+1)%4];return s+p[0]*n[1]-n[0]*p[1]},0))/2;
const sortQ=q=>{const cx=q.reduce((s,p)=>s+p[0],0)/4,cy=q.reduce((s,p)=>s+p[1],0)/4,o=[...q].sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));let k=0;o.forEach((p,i)=>{if(p[0]+p[1]<o[k][0]+o[k][1])k=i});return[0,1,2,3].map(i=>o[(k+i)%4])};
const FULL=()=>[[0,0],[1,0],[1,1],[0,1]],isFull=q=>q.every((p,i)=>Math.abs(p[0]-FULL()[i][0])+Math.abs(p[1]-FULL()[i][1])<.004);

/* ---------- Nắn phẳng và lọc ---------- */
function solve(A,b){const n=8;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}return b.map((v,i)=>v/A[i][i])}
function flat(im,q,max=2200){const iw=im.width,ih=im.height,P=q.map(p=>[p[0]*iw,p[1]*ih]),D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);let w=Math.max(D(P[0],P[1]),D(P[3],P[2])),h=Math.max(D(P[0],P[3]),D(P[1],P[2]));const k=Math.min(1,max/Math.max(w,h));w=Math.max(8,Math.round(w*k));h=Math.max(8,Math.round(h*k));const o=mk(w,h),c=o.getContext("2d",{willReadFrequently:true});
  if(isFull(q)){c.imageSmoothingQuality="high";c.drawImage(im,0,0,w,h);return o}
  const sk=Math.min(1,3000/Math.max(iw,ih)),s=mk(iw*sk,ih*sk),sc=s.getContext("2d",{willReadFrequently:true});sc.drawImage(im,0,0,s.width,s.height);const SW=s.width,SH=s.height,sd=sc.getImageData(0,0,SW,SH).data,dst=[[0,0],[w,0],[w,h],[0,h]],A=[],b=[];
  dst.forEach(([x,y],i)=>{const u=P[i][0]*sk,v=P[i][1]*sk;A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)});const m=solve(A,b),out=c.createImageData(w,h),od=out.data;
  for(let y=0,n=0;y<h;y++)for(let x=0;x<w;x++,n+=4){const z=m[6]*x+m[7]*y+1;let u=(m[0]*x+m[1]*y+m[2])/z,v=(m[3]*x+m[4]*y+m[5])/z;u=u<0?0:u>SW-1.01?SW-1.01:u;v=v<0?0:v>SH-1.01?SH-1.01:v;const i=u|0,j=v|0,fx=u-i,fy=v-j,p=(j*SW+i)*4,r=p+SW*4;for(let q=0;q<3;q++)od[n+q]=(sd[p+q]*(1-fx)+sd[p+4+q]*fx)*(1-fy)+(sd[r+q]*(1-fx)+sd[r+4+q]*fx)*fy;od[n+3]=255}
  c.putImageData(out,0,0);return o}
function filter(cv,f){if(!f)return cv;const W=cv.width,H=cv.height,c=cv.getContext("2d",{willReadFrequently:true}),im=c.getImageData(0,0,W,H),d=im.data;
  if(f===2){for(let i=0;i<d.length;i+=4){const v=d[i]*.3+d[i+1]*.59+d[i+2]*.11;d[i]=d[i+1]=d[i+2]=v}c.putImageData(im,0,0);return cv}
  // Ước lượng màu giấy từng vùng rồi chia để khử bóng, làm trắng nền
  const gs=Math.max(12,Math.round(Math.max(W,H)/40)),gw=Math.ceil(W/gs)+1,gh=Math.ceil(H/gs)+1,g=[0,1,2].map(()=>new Float32Array(gw*gh));
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const h=[0,1,2].map(()=>new Uint16Array(32));let n=0;for(let j=Math.max(0,(y-.5)*gs|0);j<Math.min(H,(y+.5)*gs);j+=2)for(let i=Math.max(0,(x-.5)*gs|0);i<Math.min(W,(x+.5)*gs);i+=2){const p=(j*W+i)*4;h[0][d[p]>>3]++;h[1][d[p+1]>>3]++;h[2][d[p+2]>>3]++;n++}for(let q=0;q<3;q++){let s=0,v=31;for(;v>0;v--){s+=h[q][v];if(s>=n*.15)break}g[q][y*gw+x]=n?v*8+6:230}}
  const mx=(a,fn)=>{const o=new Float32Array(a.length);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const l=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const xx=Math.min(gw-1,Math.max(0,x+i)),yy=Math.min(gh-1,Math.max(0,y+j));l.push(a[yy*gw+xx])}o[y*gw+x]=fn(l)}return o},avg=l=>l.reduce((a,b)=>a+b)/9,top=l=>Math.max(...l);
  for(let q=0;q<3;q++)g[q]=mx(mx(g[q],top),avg);
  for(let y=0,n=0;y<H;y++){const gy=y/gs,j=Math.min(gh-2,gy|0),fy=gy-j;for(let x=0;x<W;x++,n+=4){const gx=x/gs,i=Math.min(gw-2,gx|0),fx=gx-i,k=j*gw+i,v=[0,0,0];for(let q=0;q<3;q++){const a=g[q],b=(a[k]*(1-fx)+a[k+1]*fx)*(1-fy)+(a[k+gw]*(1-fx)+a[k+gw+1]*fx)*fy;v[q]=d[n+q]/Math.max(40,b)}
      if(f===3){const l=v[0]*.3+v[1]*.59+v[2]*.11,t=Math.min(1,Math.max(0,(l-.6)/.16))*255;d[n]=d[n+1]=d[n+2]=t}else for(let q=0;q<3;q++){const t=Math.min(1,Math.max(0,(v[q]-.12)/.8));d[n+q]=255*Math.pow(t,1.25)}}}
  c.putImageData(im,0,0);return cv}
const turn=(cv,r)=>{r=((r%360)+360)%360;if(!r)return cv;const s=r%180!==0,o=mk(s?cv.height:cv.width,s?cv.width:cv.height),c=o.getContext("2d");c.translate(o.width/2,o.height/2);c.rotate(r*Math.PI/180);c.drawImage(cv,-cv.width/2,-cv.height/2);return o};

/* ---------- Tài liệu ---------- */
let doc=null,mode="doc",at=0;
const DB=new Promise(ok=>{try{const q=indexedDB.open("ghidau-tailieu",1);q.onupgradeneeded=()=>q.result.createObjectStore("d",{keyPath:"id"});q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}catch{ok(null)}});
const tx=async(m,f)=>{const d=await DB;if(!d)throw 0;return new Promise((ok,no)=>{const t=d.transaction("d",m),q=f(t.objectStore("d"));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const pad2=n=>String(n).padStart(2,"0"),stampName=()=>{const n=new Date;return`GhiDau_${n.getFullYear()}${pad2(n.getMonth()+1)}${pad2(n.getDate())}_${pad2(n.getHours())}${pad2(n.getMinutes())}`};
const fresh=()=>({id:window.GD.seqId(),name:stampName(),t:Date.now(),pages:[],src:{}});
let saveQ=Promise.resolve();const save=()=>{if(!doc?.pages.length)return;doc.t=Date.now();const d=doc,used=new Set(d.pages.map(p=>p.s));for(const k in d.src)if(!used.has(k))delete d.src[k];const o={...d,pages:d.pages.map(({url,...p})=>p)};saveQ=saveQ.then(()=>tx("readwrite",s=>s.put(o))).catch(()=>{})};
const pj=new Map;async function pdfjs(){await lib("lib/pdf.min.js");const L=window.pdfjsLib||window["pdfjs-dist/build/pdf"];L.GlobalWorkerOptions.workerSrc="lib/pdf.worker.min.js";return L}
async function openSrc(k){if(!pj.has(k)){const L=await pdfjs();pj.set(k,L.getDocument({data:doc.src[k].slice(),isEvalSupported:false,enableXfa:false}).promise)}return pj.get(k)}
const crisp=c=>{c.imageSmoothingQuality="high";return c};
/* Vẽ trang như người dùng nhìn thấy, cạnh dài tối đa max */
async function draw(p,max,signs=true){let c;if(p.k==="img"){const im=await loadImg(p.out),k=Math.min(1,max/Math.max(im.width,im.height));c=mk(im.width*k,im.height*k);crisp(c.getContext("2d")).drawImage(im,0,0,c.width,c.height);im.close()}
  else{const pg=await(await openSrc(p.s)).getPage(p.i+1),r=pg.rotate+p.rot,v0=pg.getViewport({scale:1,rotation:r}),v=pg.getViewport({scale:max/Math.max(v0.width,v0.height),rotation:r});c=mk(v.width,v.height);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;pg.cleanup()}
  if(signs)for(const s of p.signs){const im=await loadImg(s.b);const w=s.w*c.width;crisp(c.getContext("2d")).drawImage(im,s.x*c.width,s.y*c.height,w,w*im.height/im.width);im.close()}return c}
async function thumb(p){p.th=await jpg(await draw(p,420),.8);p.url&&URL.revokeObjectURL(p.url);p.url=null}
async function build(p,im){const own=!im;im||=await loadImg(p.raw);const c=turn(filter(flat(im,p.q),p.f),p.rot);p.out=await jpg(c,p.f===3?.8:.9);if(own)im.close();await thumb(p)}
const uOf=p=>p.url||=URL.createObjectURL(p.th);
async function addImg(f,scan){const im=await loadImg(f);const p={k:"img",raw:f,q:(scan&&findQuad(im))||FULL(),f:scan?1:0,rot:0,signs:[]};await build(p,im);im.close();doc.pages.push(p);return p}
async function addPdf(f){const k="s"+window.GD.seqId();doc.src[k]=await bytes(f);let d;try{d=await openSrc(k)}catch{delete doc.src[k];pj.delete(k);throw"badPdf"}for(let i=0;i<d.numPages;i++){const p={k:"pdf",s:k,i,rot:0,signs:[]};await thumb(p);doc.pages.push(p);cover(`${tr("busy")} ${i+1}/${d.numPages}`)}}
function docUI(){if(!doc)return;$("docT").textContent=`${tr(mode)}${doc.pages.length?` (${doc.pages.length})`:""}`;$("dHint").textContent=!doc.pages.length?tr("noPage"):mode==="idc"&&doc.pages.length===1?tr("backS"):"";$("dHint").hidden=!$("dHint").textContent;$("dExp").hidden=!doc.pages.length;
  $("pgs").replaceChildren(...doc.pages.map((p,i)=>{const b=document.createElement("button"),m=new Image,s=document.createElement("span");m.src=uOf(p);m.alt="";s.textContent=`${tr("page")} ${i+1}`;b.append(m,s);b.onclick=()=>{at=i;pageUI();$("dPage").showModal()};return b}))}
const changed=()=>{save();docUI()};
/* Ghép hai mặt thẻ lên một trang A4 đúng cỡ thật 85,6 mm */
async function joinCard(){const W=2480,H=3508,c=mk(W,H),x=crisp(c.getContext("2d"));x.fillStyle="#fff";x.fillRect(0,0,W,H);for(let i=0;i<2;i++){const im=await loadImg(doc.pages[i].out),w=1011,h=Math.min(1100,w*im.height/im.width),ww=h*im.width/im.height;x.drawImage(im,(W-ww)/2,i?1900:700,ww,h);im.close()}
  const b=await jpg(c,.92),p={k:"img",raw:b,q:FULL(),f:0,rot:0,signs:[]};await build(p);doc.pages=[p,...doc.pages.slice(2)];mode="doc"}

/* ---------- Màn hình cắt ---------- */
let cp=null;
async function openCrop(p){const im=await loadImg(p.raw);cp={p,im,q:p.q.map(a=>[...a]),f:p.f};$("dCrop").showModal();const w=$("dCrop").querySelector(".body").clientWidth-36,h=innerHeight*.6,k=Math.min(w/im.width,h/im.height),r=Math.min(3,devicePixelRatio||1),c=$("cv");cp.w=im.width*k;cp.h=im.height*k;cp.r=r;c.width=cp.w*r;c.height=cp.h*r;c.style.width=cp.w+"px";c.style.height=cp.h+"px";cropUI();cropDraw()}
function cropUI(){btns($("cF"),[0,1,2,3].map(i=>[i,"f"+i]),()=>cp?.f,v=>{cp.f=v;cropUI()})}
function cropDraw(){const c=$("cv"),x=c.getContext("2d"),{w,h,r,q,im}=cp;x.setTransform(r,0,0,r,0,0);x.drawImage(im,0,0,w,h);x.fillStyle="#24121280";x.beginPath();x.rect(0,0,w,h);q.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0]*w,p[1]*h));x.closePath();x.fill("evenodd");x.strokeStyle="#ff4b3a";x.lineWidth=2.5;x.beginPath();q.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0]*w,p[1]*h));x.closePath();x.stroke();
  for(const p of q){x.beginPath();x.arc(p[0]*w,p[1]*h,11,0,7);x.fillStyle="#fff";x.fill();x.stroke()}
  if(cp.d>=0){const p=q[cp.d],R=52,cx=p[0]<.5?w-R-8:R+8,cy=R+8,z=2.4;x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();x.fillStyle="#241212";x.fillRect(cx-R,cy-R,R*2,R*2);x.drawImage(im,cx-p[0]*w*z,cy-p[1]*h*z,w*z,h*z);x.restore();x.beginPath();x.arc(cx,cy,R,0,7);x.moveTo(cx-9,cy);x.lineTo(cx+9,cy);x.moveTo(cx,cy-9);x.lineTo(cx,cy+9);x.stroke()}}
{const c=$("cv"),pt=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]};
c.onpointerdown=e=>{const m=pt(e);let b=1e9;cp.q.forEach((p,i)=>{const d=Math.hypot((p[0]-m[0])*cp.w,(p[1]-m[1])*cp.h);if(d<b){b=d;cp.d=i}});cp.o=[cp.q[cp.d][0]-m[0],cp.q[cp.d][1]-m[1]];try{c.setPointerCapture(e.pointerId)}catch{}cropDraw()};
c.onpointermove=e=>{if(!cp||!(cp.d>=0))return;const m=pt(e);cp.q[cp.d]=[0,1].map(i=>Math.min(1,Math.max(0,m[i]+cp.o[i])));cropDraw()};
c.onpointerup=c.onpointercancel=()=>{if(cp){cp.d=-1;cropDraw()}}}
$("cAuto").onclick=()=>{const q=findQuad(cp.im);if(!q)return toast(tr("none"));cp.q=q;cropDraw()};$("cAll").onclick=()=>{cp.q=FULL();cropDraw()};
$("cOk").onclick=()=>work(async()=>{const{p,q,f,im}=cp;const s=sortQ(q),moved=p.signs.length;p.q=isFull(s)?FULL():s;p.f=f;if(moved)p.signs=[];await build(p,im);$("dCrop").close();if(mode==="idc"&&doc.pages.length>=2)await joinCard();changed();if($("dPage").open)pageUI()});
$("dCrop").addEventListener("close",()=>{cp?.im.close?.();cp=null});

/* ---------- Từng trang ---------- */
function pageUI(){const p=doc.pages[at];if(!p)return $("dPage").close();$("ppT").textContent=`${tr("page")} ${at+1}/${doc.pages.length}`;$("pCrop").hidden=p.k!=="img";$("pUnsign").hidden=!p.signs.length;$("pUp").hidden=!at;$("pDown").hidden=at>=doc.pages.length-1;$("pp").src=uOf(p);const n=at;draw(p,1400).then(jpg).then(b=>{if(n===at&&doc.pages[at]===p){const u=URL.createObjectURL(b);$("pp").onload=()=>URL.revokeObjectURL(u);$("pp").src=u}}).catch(()=>{})}
$("pCrop").onclick=()=>work(()=>openCrop(doc.pages[at]));
$("pRot").onclick=()=>work(async()=>{const p=doc.pages[at];p.rot=(p.rot+90)%360;if(p.signs.length){p.signs=[];toast(tr("signL"))}p.k==="img"?await build(p):await thumb(p);changed();pageUI()});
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
async function openSign(){const p=doc.pages[at];sig||=window.GD.store.get("ghidau.sign",null);if(!sig)return openPad();if(!$("dSign").open)$("dSign").showModal();const mw=$("dSign").querySelector(".body").clientWidth-36,c0=await draw(p,1400),k=Math.min(mw/c0.width,innerHeight*.55/c0.height),c=$("sc");c.width=c0.width;c.height=c0.height;c.style.width=c0.width*k+"px";c.style.height=c0.height*k+"px";c.getContext("2d").drawImage(c0,0,0);const g=$("sg");g.src=sig;await g.decode();sp={x:.55,y:.72,w:+$("sz").value/100};placeSig()}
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
async function makePdf(){await lib("lib/pdf-lib.min.js");const{PDFDocument,degrees}=window.PDFLib,ps=picked(),out=await PDFDocument.create(),mark=$("eMark").value.trim(),pass=$("ePass").value,cache={},mc={};out.setTitle(fname());out.setCreator("Ghi Dấu");
  const ov=async(pg,rot,box,b,x,y,w,h)=>{const im=await out.embedPng(await bytes(b));const{x:X0,y:Y0,width:PW,height:PH}=box;let ax,ay;if(rot===0){ax=x;ay=PH-y-h}else if(rot===90){ax=y+h;ay=x}else if(rot===180){ax=PW-x;ay=y+h}else{ax=PW-y-h;ay=PH-x}pg.drawImage(im,{x:X0+ax,y:Y0+ay,width:w,height:h,rotate:degrees(rot)})};
  for(let n=0;n<ps.length;n++){const p=ps[n];cover(`${tr("busy")} ${n+1}/${ps.length}`);await tick();let pg,rot=0,box,vw,vh,ix=0,iy=0,iw,ih;
    if(p.k==="pdf"&&!eq){cache[p.s]||=await PDFDocument.load(doc.src[p.s],{updateMetadata:false});[pg]=await out.copyPages(cache[p.s],[p.i]);out.addPage(pg);rot=(((pg.getRotation().angle+p.rot)%360)+360)%360;pg.setRotation(degrees(rot));box=pg.getCropBox();[vw,vh]=rot%180?[box.height,box.width]:[box.width,box.height];iw=vw;ih=vh}
    else{const c=eq||p.signs.length||p.k==="pdf"?await draw(p,eq===2?1100:eq===1?1650:3000):null,b=c?await jpg(c,eq===2?.55:eq===1?.68:.9):p.out,im=await out.embedJpg(await bytes(b));let A=[595.28,841.89];if(im.width>im.height*1.05)A=[841.89,595.28];
      if(p.k==="pdf"){const v=(await(await openSrc(p.s)).getPage(p.i+1));const r=v.getViewport({scale:1,rotation:v.rotate+p.rot});A=[r.width,r.height]}
      const k=Math.min(A[0]/im.width,A[1]/im.height);pg=out.addPage(A);iw=im.width*k;ih=im.height*k;ix=(A[0]-iw)/2;iy=(A[1]-ih)/2;pg.drawImage(im,{x:ix,y:iy,width:iw,height:ih});box={x:0,y:0,width:A[0],height:A[1]};[vw,vh]=A}
    if(p.k==="pdf"&&!eq)for(const s of p.signs){const im=await loadImg(s.b),w=s.w*iw;await ov(pg,rot,box,s.b,s.x*iw,s.y*ih,w,w*im.height/im.width);im.close()}
    if(mark){const k=`${Math.round(vw)}x${Math.round(vh)}`;mc[k]||=await png(markCanvas(vw,vh,mark));await ov(pg,rot,box,mc[k],0,0,vw,vh)}}
  if(pass)out.encrypt({userPassword:pass,ownerPassword:crypto.randomUUID(),permissions:{printing:"highResolution",copying:true,modifying:true,annotating:true,fillingForms:true,contentAccessibility:true,documentAssembly:true}});
  return new Blob([await out.save()],{type:"application/pdf"})}
$("ePdf").onclick=()=>work(async()=>{const b=await makePdf();cover();await saveFile(b,fname()+".pdf")});
if(window.NAT)$("ePrint").onclick=()=>work(async()=>{const p=$("ePass").value;$("ePass").value="";let b;try{b=await makePdf()}finally{$("ePass").value=p}cover();await window.NAT.print(b,fname()+".pdf")});
$("eShare").onclick=()=>work(async()=>{const b=await makePdf();cover();await shareFile(b,fname()+".pdf")});
const withMark=c=>{const t=$("eMark").value.trim();if(t){const m=markCanvas(c.width,c.height,t);c.getContext("2d").drawImage(m,0,0,c.width,c.height)}return c};
$("eImg").onclick=()=>work(async()=>{const ps=picked(),fs=[];for(let i=0;i<ps.length;i++){cover(`${tr("busy")} ${i+1}/${ps.length}`);await tick();fs.push([`${fname()}_${i+1}.jpg`,await jpg(withMark(await draw(ps[i],[2400,1650,1100][eq])),eq?.7:.9)])}cover();fs.length===1?await saveFile(fs[0][1],fs[0][0]):await saveFile(await zip(fs,"application/zip"),fname()+".zip")});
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
let qs=null;const qStop=()=>{qs?.getTracks().forEach(t=>t.stop());qs=null;$("qv").hidden=$("qH").hidden=true};
function readQr(src,w,h){const k=Math.min(1,1000/Math.max(w,h)),c=mk(w*k,h*k),x=c.getContext("2d",{willReadFrequently:true});x.drawImage(src,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height);return window.jsQR(d.data,d.width,d.height)?.data||""}
function qShow(t){qStop();$("qt").value=t;$("qt").hidden=$("qB").hidden=false;const ok=/^https?:\/\/\S+$/i.test(t.trim());$("qA").hidden=!ok;if(ok)$("qA").href=t.trim();else $("qA").removeAttribute("href")}
async function openQr(){$("qt").hidden=$("qB").hidden=true;$("dQr").showModal();await lib("lib/jsQR.js");try{if(!navigator.mediaDevices?.getUserMedia)return;const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});if(!$("dQr").open)return s.getTracks().forEach(t=>t.stop());qs=s;const v=$("qv");v.srcObject=s;v.hidden=$("qH").hidden=false;await v.play();const loop=()=>{if(qs!==s)return;if(v.videoWidth){const t=readQr(v,v.videoWidth,v.videoHeight);if(t)return qShow(t)}setTimeout(loop,180)};loop()}catch{qStop()}}
$("dQr").addEventListener("close",qStop);$("qI").onclick=()=>$("fQr").click();$("qCopy").onclick=()=>copy($("qt").value);
$("fQr").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)work(async()=>{await lib("lib/jsQR.js");const im=await loadImg(f),t=readQr(im,im.width,im.height);im.close();t?qShow(t):toast(tr("none"))})};

/* ---------- Danh mục công cụ ---------- */
const G0=["doc","idc","ocr","qr"],G1=["i2p","merge","order","sign","mark","lock","comp","p2i","long"];
function start(k){if(k==="qr")return openQr();mode=k;doc=fresh();pj.clear();docUI();$("dDoc").showModal();(["doc","idc","ocr"].includes(k)?$("fShot"):k==="i2p"?$("fImg"):$("fPdf")).click()}
for(const[h,g]of[["tl0",G0],["tl1",G1]])$(h).replaceChildren(...g.map(k=>{const b=document.createElement("button");b.innerHTML=`<span class="ph">${svg(k)}</span><b data-t="${k}"></b><svg class="i" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg><small data-t="${k}_"></small>`;b.onclick=()=>start(k);return b}));
async function recents(){let a=[];try{a=(await tx("readonly",s=>s.getAll())).sort((x,y)=>y.t-x.t)}catch{}$("rcH").hidden=!a.length;$("rcs").replaceChildren(...a.map(d=>{const r=document.createElement("div"),b=document.createElement("button"),m=new Image,t=document.createElement("span"),n=document.createElement("b"),i=document.createElement("span"),x=document.createElement("button");r.className="rc";m.alt="";const u=URL.createObjectURL(d.pages[0].th);m.onload=()=>URL.revokeObjectURL(u);m.src=u;n.textContent=d.name;i.className="note";i.textContent=`${window.GD.day(new Date(d.t))}, ${tr("page")}: ${d.pages.length}`;t.append(n,i);b.append(m,t);b.onclick=()=>{doc=d;mode="doc";pj.clear();docUI();$("dDoc").showModal()};
  x.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>';x.ariaLabel=tr("del");let arm=false;x.onclick=async()=>{if(!arm){arm=true;x.style.color="var(--redink)";return toast(tr("del2"))}await tx("readwrite",s=>s.delete(d.id)).catch(()=>{});recents()};r.append(b,x);return r}))}
tb.addEventListener("click",()=>{$("dTools").showModal();recents()});
$("dDoc").addEventListener("close",()=>saveQ.then(recents));
function openExp(){if(!$("eName").value||$("eName").dataset.d!=doc.id){$("eName").value=doc.name;$("eName").dataset.d=doc.id;$("eRange").value=$("ePass").value=$("eMark").value="";eq=mode==="comp"?1:0}eqUI();$("eShare").hidden=!window.GD.canShare;$("dExpt").showModal();const f={order:"eRange",mark:"eMark",lock:"ePass"}[mode];if(f)$(f).focus()}
$("dExp").onclick=openExp;$("eName").onchange=()=>{doc.name=fname();save()};$("eOcr").onclick=()=>{try{openOcr(picked())}catch(e){toast(tr(e))}};
$("dShot").onclick=()=>$("fShot").click();$("dImg").onclick=()=>$("fImg").click();$("dFile").onclick=()=>$("fPdf").click();
/* Sau khi nạp tệp, đưa thẳng tới bước tiếp theo của công cụ đã chọn */
const next=()=>{if(!doc.pages.length)return;if(mode==="sign"&&doc.pages.length===1){at=0;pageUI();$("dPage").showModal();return openSign()}if(["mark","lock","comp","p2i","long"].includes(mode))openExp();if(mode==="ocr")openOcr(doc.pages)};
$("fShot").onchange=e=>{const f=e.target.files[0];e.target.value="";if(f)work(async()=>{const p=await addImg(f,true);if(mode==="ocr"||mode==="idc")p.f=mode==="idc"?0:1;if(mode==="idc")await build(p);changed();at=doc.pages.length-1;await openCrop(p)})};
$("fImg").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(fs.length)work(async()=>{const scan=["doc","ocr","idc"].includes(mode);for(let i=0;i<fs.length;i++){cover(`${tr("busy")} ${i+1}/${fs.length}`);const p=await addImg(fs[i],scan);if(mode==="idc"){p.f=0;await build(p)}}if(mode==="idc"&&doc.pages.length>=2)await joinCard();changed();next()})};
$("fPdf").onchange=e=>{const fs=[...e.target.files];e.target.value="";if(fs.length)work(async()=>{try{for(const f of fs)f.type==="application/pdf"||/\.pdf$/i.test(f.name)?await addPdf(f):await addImg(f,false)}finally{changed()}next()})};
$("dCrop").addEventListener("close",()=>{if(mode==="ocr"&&doc?.pages.length&&!$("dPage").open)openOcr(doc.pages)});
$("oL").replaceChildren(...LK.map(k=>{const o=document.createElement("option");o.value=k;o.textContent=LANG[k][0];return o}));
$("lang").addEventListener("change",()=>{docUI();recents()});
ui();
}
