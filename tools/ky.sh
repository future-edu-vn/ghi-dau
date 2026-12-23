#!/usr/bin/env bash
# Ký, kiểm tra chữ ký rồi đăng lên Releases.
set -euo pipefail
[ -n "${KS_B64:-}" ] || { echo "::error::Chưa nạp GD_KEYSTORE_B64 vào môi trường phat-hanh"; exit 1; }
K="$RUNNER_TEMP/gd.jks"; trap 'rm -f "$K"' EXIT
echo "$KS_B64" | base64 -d > "$K"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
A="ra/GhiDau-1.0.$BUILD.apk"; B="ra/GhiDau-1.0.$BUILD.aab"
"$BT/zipalign" -f -P 16 4 ra/tho.apk ra/can.apk
"$BT/apksigner" sign --ks "$K" --ks-pass env:KS_PASS --ks-key-alias ghidau --out "$A" ra/can.apk
CERT=$("$BT/apksigner" verify --print-certs "$A" | grep -m1 'SHA-256 digest' | awk '{print $NF}')
# Từ lần phát hành thứ hai, chữ ký phải trùng lần đầu thì người dùng mới cập nhật được
if [ -n "${CHI_THU:-}" ]; then :; elif [ -f chung-thu.txt ]; then grep -q "$CERT" chung-thu.txt || { echo "::error::Sai khóa ký"; exit 1; }; else echo "::warning::Chưa có chung-thu.txt. Vân tay khóa: $CERT"; fi
mv ra/tho.aab "$B"
jarsigner -keystore "$K" -storepass:env KS_PASS -sigalg SHA256withRSA -digestalg SHA-256 "$B" ghidau >/dev/null
{ echo "## Có gì mới"; grep '^-' android-app/thay-doi.txt; echo; echo "Tải tệp \`.apk\`, mở trên điện thoại Android 7 trở lên và cho phép cài từ nguồn này. Tệp \`.aab\` chỉ dùng để nộp CH Play."; echo; echo "- SHA-256 tệp APK: \`$(sha256sum "$A" | cut -d' ' -f1)\`"; echo "- SHA-256 chứng thư ký: \`$CERT\`"; } > ra/ghi-chu.md
if [ -n "${CHI_THU:-}" ]; then jarsigner -verify "$B" | grep -q "jar verified" && echo "ĐẠT  ký thử APK và AAB" && ls -la "$A" "$B" && cat ra/ghi-chu.md && exit 0; exit 1; fi
gh release create "v1.0.$BUILD" "$A" "$B" --title "Ghi Dấu 1.0.$BUILD" --notes-file ra/ghi-chu.md --target "$GITHUB_SHA"
