@echo off
setlocal
cd /d "%~dp0"
set "J=%ProgramFiles%\Android\Android Studio\jbr\bin"
if not exist "%J%\javac.exe" set "J=%JAVA_HOME%\bin"
if not defined ANDROID_HOME set "ANDROID_HOME=%USERPROFILE%\AppData\Local\Android\Sdk"
set "T=%ANDROID_HOME%\build-tools\36.0.0"
set "API=%ANDROID_HOME%\platforms\android-37.0\android.jar"
if not exist "%API%" set "API=%ANDROID_HOME%\platforms\android-36\android.jar"
if not exist "%API%" goto setup
if not exist "%T%\aapt2.exe" goto setup
set "OUT=%CD%\build\work-%RANDOM%-%RANDOM%"
set "SRC=%CD%\app\src\main"
mkdir "%OUT%\classes" || goto failed
"%T%\aapt2.exe" compile --dir "%SRC%\res" -o "%OUT%\res.zip" || goto failed
"%T%\aapt2.exe" link -o "%OUT%\raw.apk" -I "%API%" --manifest "%CD%\sdk\AndroidManifest.xml" --min-sdk-version 26 --target-sdk-version 36 --version-code 3 --version-name 0.3.0 -A "%SRC%\assets" "%OUT%\res.zip" || goto failed
"%J%\javac.exe" -encoding UTF-8 --release 17 -classpath "%API%" -d "%OUT%\classes" "%SRC%\java\app\daymark\offline\MainActivity.java" || goto failed
"%J%\jar.exe" cf "%OUT%\code.jar" -C "%OUT%\classes" . || goto failed
"%J%\java.exe" -cp "%T%\lib\d8.jar" com.android.tools.r8.D8 --min-api 26 --lib "%API%" --output "%OUT%" "%OUT%\code.jar" || goto failed
"%J%\jar.exe" uf "%OUT%\raw.apk" -C "%OUT%" classes.dex || goto failed
"%T%\zipalign.exe" -f 4 "%OUT%\raw.apk" "%OUT%\aligned.apk" || goto failed
if not defined DAYMARK_TEST_KEY_DIR set "DAYMARK_TEST_KEY_DIR=%LOCALAPPDATA%\DaymarkBuild"
if not exist "%DAYMARK_TEST_KEY_DIR%" mkdir "%DAYMARK_TEST_KEY_DIR%" || goto failed
set "KEY=%DAYMARK_TEST_KEY_DIR%\daymark-test.p12"
if not exist "%KEY%" (
  "%J%\keytool.exe" -genkeypair -alias daymark -storetype PKCS12 -keystore "%KEY%" -storepass android -keyalg RSA -keysize 2048 -validity 3650 -dname "CN=Daymark Test" || goto failed
)
"%J%\java.exe" -jar "%T%\lib\apksigner.jar" sign --ks "%KEY%" --ks-pass pass:android --out "%OUT%\ShelbyTrack.apk" "%OUT%\aligned.apk" || goto failed
"%J%\java.exe" -jar "%T%\lib\apksigner.jar" verify --verbose "%OUT%\ShelbyTrack.apk" || goto failed
copy /y "%OUT%\ShelbyTrack.apk" "build\ShelbyTrack.apk" || goto failed
echo Verified test build at build\ShelbyTrack.apk
pause
exit /b 0
:setup
echo Install Android SDK Platform 37.0 or 36 and Android Build Tools 36.0.0.
:failed
echo Build failed. See errors above.
pause
exit /b 1
