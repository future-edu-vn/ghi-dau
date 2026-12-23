#!/usr/bin/env bash
# Build APK và AAB chưa ký vào thư mục ra/
set -euo pipefail
mkdir -p ra ~/.gradle/init.d; cp tools/nguon-maven.gradle ~/.gradle/init.d/
pip install --quiet pillow; cd android-app; npm install --no-audit --no-fund
for K in apk play; do
  CHANNEL=$K python3 dung.py
  T=$([ $K = apk ] && echo assembleRelease || echo bundleRelease)
  for i in 1 2 3 4 5; do
    (cd android && bash ./gradlew --no-daemon --console=plain "$T") && break
    [ "$i" = 5 ] && { echo "::error::Build $K hỏng sau 5 lần"; exit 1; }
    echo "Lần $i hỏng, chờ $((i*60)) giây"; sleep $((i*60))
  done
  [ $K = apk ] && cp android/app/build/outputs/apk/release/app-release-unsigned.apk ../ra/tho.apk || cp android/app/build/outputs/bundle/release/app-release.aab ../ra/tho.aab
done
ls -la ../ra
