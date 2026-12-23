#!/usr/bin/env bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
tools="${BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/35.0.0}"
platform="${ANDROID_JAR:-${ANDROID_HOME:-}/platforms/android-35/android.jar}"
[[ -x "$tools/aapt2" && -f "$platform" && -f dist/index.html ]] || { echo "Build the web app first and provide Android SDK 35."; exit 1; }
out="$PWD/.local/build"
mkdir -p "$out" .local/signing
stage=$(mktemp -d "$out/tmp.XXXXXXXX")
trap 'rm -rf "$stage"' EXIT
mkdir -p "$stage"/{classes,dex,assets}
cp dist/index.html THIRD_PARTY_NOTICES.txt "$stage/assets"
# The optional account link is private build configuration. It is never part of the web app.
url="${WORKSPACE_URL:-}"
if [[ -n "$url" && ! "$url" =~ ^https://[a-zA-Z0-9.-]+/?$ ]];then echo "Specify one HTTPS host without a path."; exit 1;fi
printf 'package app.studentos.planner.trial; final class Account { static final String URL = "%s"; }\n' "$url" > "$stage/Account.java"
"$tools/aapt2" compile --dir android/res -o "$stage/res.zip"
"$tools/aapt2" link --min-sdk-version 26 --target-sdk-version 35 -o "$stage/package.apk" -I "$platform" --manifest android/AndroidManifest.xml -A "$stage/assets" "$stage/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -encoding UTF-8 -bootclasspath "$platform:$tools/core-lambda-stubs.jar" -d "$stage/classes" android/src/MainActivity.java "$stage/Account.java"
java -m jdk.jartool/sun.tools.jar.Main cf "$stage/app.jar" -C "$stage/classes" .
"$tools/d8" --min-api 26 --lib "$platform" --output "$stage/dex" "$stage/app.jar"
(cd "$stage/dex" && zip -q -0 "$stage/package.apk" classes.dex)
"$tools/zipalign" -f 4 "$stage/package.apk" "$stage/aligned.apk"
keystore="$PWD/.local/signing/test.p12"
passfile="$PWD/.local/signing/test.pass"
if [ ! -f "$keystore" ]; then
 openssl rand -hex 24 > "$passfile"
 keytool -genkeypair -keystore "$keystore" -alias studentos -keyalg RSA -keysize 3072 -validity 7300 -dname "CN=StudentOS Personal Test" -storepass:file "$passfile" -keypass:file "$passfile" -noprompt
fi
"$tools/apksigner" sign --ks "$keystore" --ks-pass "file:$passfile" --ks-key-alias studentos --out "$out/StudentOS.apk" "$stage/aligned.apk"
"$tools/apksigner" verify --verbose "$out/StudentOS.apk"
"$tools/zipalign" -c 4 "$out/StudentOS.apk"
echo "Personal test package · .local/build/StudentOS.apk"

