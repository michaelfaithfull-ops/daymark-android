@echo off
setlocal
cd /d "%~dp0"
if not defined DAYMARK_TEST_KEY_DIR set "DAYMARK_TEST_KEY_DIR=C:\workspace\DaymarkTestSigning"
if not exist "%DAYMARK_TEST_KEY_DIR%\daymark-test.p12" (
  echo Original Daymark test key missing. No replacement key has been created.
  echo Keep your current app installed to preserve all data.
  pause
  exit /b 1
)
call Build-Daymark.cmd
if errorlevel 1 exit /b 1
explorer.exe /select,"%CD%\build\ShelbyTrack.apk"
