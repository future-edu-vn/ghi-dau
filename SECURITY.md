# Bảo mật

## Nhận biết bản chính thức
- Chỉ tải ở https://github.com/future-edu-vn/ghi-dau/releases
- Vân tay SHA-256 của chứng thư ký: `362c678ae0ecd2ecae301bd40fb6e790a4210eaffd0cade506856505fbf0708d`
- Mã SHA-256 của từng tệp nằm trong ghi chú phát hành.

## Mã xác thực ảnh
- Khóa ký ECDSA P-256 tạo trong Android Keystore, không đọc ra được, mỗi máy một khóa. Kho mã công khai không chứa bí mật nào.
- Tệp mang theo chuỗi chứng thư của khóa. `web/xacthuc.js` kiểm tra chuỗi tới chứng thư gốc của Google, tên gói, vân tay ứng dụng, mức bảo mật phần cứng và trạng thái khóa bootloader.
- Phần được ký: mã băm hình ảnh, giờ, múi giờ, vị trí. Không băm EXIF vì Android tự xóa tọa độ trong EXIF khi ứng dụng khác đọc ảnh.
- Giới hạn: chưa tra danh sách khóa bị Google thu hồi; không phát hiện được ảnh chụp lại màn hình; máy không có chứng thực phần cứng chỉ được xếp mức "có điểm cần lưu ý".
- `docs/xacthuc.js` là bản sao của `web/xacthuc.js`; hai tệp phải giống nhau, bản dựng sẽ dừng nếu khác.

## Báo lỗ hổng
Gửi email tới sondn3105@gmail.com. Xin đừng đăng công khai trước khi có bản sửa.
