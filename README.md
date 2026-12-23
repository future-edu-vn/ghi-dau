<img src="logo.svg" width="96" alt="Logo Ghi Dấu">

# Ghi Dấu

Camera đóng dấu thời gian, vị trí lên ảnh cho Android. Miễn phí, không quảng cáo, không cần tài khoản, 8 ngôn ngữ.

*Free, ad-free timestamp camera for Android, in 8 languages. No account, no tracking.*

## Tải về
Tệp `.apk` mới nhất ở mục [Releases](../../releases). Dùng cho Android 7 trở lên.

## Làm được
- **Đóng dấu ảnh:** 5 mẫu dấu, 6 font, đổi màu, cỡ chữ, logo, ghi chú; tự điền địa chỉ; xoay theo hướng cầm máy.
- **Báo cáo:** xếp nhiều ảnh thành tệp PDF khổ A4, có chú thích.
- **Công cụ:** quét tài liệu, thẻ 2 mặt, đọc chữ, mã QR; hợp nhất, tách, ký tên, khóa, nén PDF.

## Cần biết
- Giờ và vị trí lấy từ điện thoại nên có thể bị chỉnh. Dấu trên ảnh giúp ghi chép, không thay chứng cứ pháp lý.
- Chữ ký trong ứng dụng là hình ảnh, không phải chữ ký số.

[Chính sách quyền riêng tư](CHINH-SACH-RIENG-TU.md)

## Nhà phát triển
**Đặng Ngọc Sơn**, nhà phát triển cá nhân tại Việt Nam. Liên hệ: sondn3105@gmail.com. Đây là dự án cá nhân, không thuộc công ty nào.

## Dành cho người phát triển
- `web/` toàn bộ ứng dụng. `android-app/` phần đóng gói Android. `tools/` bài thử và ký.
- Đẩy mã lên `main`: GitHub tự build và bấm thử trên máy ảo.
- Tự sửa lỗi: quy trình trong [TU-SUA-LOI.md](TU-SUA-LOI.md), mã nhận báo lỗi trong `thu-log/`.
- Phát hành: sửa `android-app/thay-doi.txt`, rồi bấm Actions > Ghi Dấu > Run workflow.
- Giấy phép thư viện: `web/lib/GIAY-PHEP.txt`.
