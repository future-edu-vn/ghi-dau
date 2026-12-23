# Tạo khóa ký MỘT LẦN. Mất khóa là không phát hành được bản cập nhật cho người đang dùng.
$Dev = Split-Path -Parent $PSScriptRoot
$K = Join-Path $Dev "khoa"; $jks = Join-Path $K "ghidau.jks"
if (Test-Path $jks) { Write-Host "Đã có khóa, không tạo lại." -ForegroundColor Yellow; exit 0 }
$kt = Get-ChildItem "$env:USERPROFILE\Documents\cleanyourtv-vhga\toolchain\jdk-*\bin\keytool.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if (-not $kt) { $kt = (Get-Command keytool -ErrorAction SilentlyContinue).Source }
if (-not $kt) { Write-Host "Không thấy keytool. Hãy cài Java (JDK 17 trở lên) rồi chạy lại." -ForegroundColor Red; exit 1 }
New-Item -ItemType Directory -Force -Path $K | Out-Null
$b = New-Object byte[] 24; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
$pw = [Convert]::ToBase64String($b) -replace '[^A-Za-z0-9]', 'x'
& $kt -genkeypair -keystore $jks -storetype PKCS12 -alias ghidau -keyalg RSA -keysize 4096 -validity 10950 -storepass $pw -dname "CN=Ghi Dau"
if (-not (Test-Path $jks)) { Write-Host "Chưa tạo được khóa." -ForegroundColor Red; exit 1 }
[IO.File]::WriteAllText((Join-Path $K "GD_KEYSTORE_PASS.txt"), $pw)
[IO.File]::WriteAllText((Join-Path $K "GD_KEYSTORE_B64.txt"), [Convert]::ToBase64String([IO.File]::ReadAllBytes($jks)))
Write-Host "XONG. Chép thư mục 'khoa' ra USB hoặc ổ đĩa riêng, KHÔNG gửi cho ai." -ForegroundColor Green
Write-Host "GitHub > kho ghi-dau > Settings > Environments > phat-hanh > Add environment secret:"
Write-Host "  GD_KEYSTORE_B64  = nội dung tệp GD_KEYSTORE_B64.txt"
Write-Host "  GD_KEYSTORE_PASS = nội dung tệp GD_KEYSTORE_PASS.txt"
Start-Process explorer.exe $K
