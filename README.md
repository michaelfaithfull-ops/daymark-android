# Daymark for Android

Set a points goal and log activities throughout the day. Morning and evening checklists reset at local midnight without affecting points. History keeps the points and checks from previous days that you opened the app.

## Update from 0.1.0 on the original Windows PC

Extract the ZIP and double-click **Update-Daymark.cmd**. This uses the existing test key in C:\workspace\DaymarkTestSigning and stops if the key is missing. Press a key at the success prompt to reveal build\Daymark.apk. Copy the APK to your phone and choose Update. If Android refuses the update, keep the existing app installed. Removing it deletes the local records.

Version 0.2.0 fits the WebView inside the system bars and display cutout. In History, use the month controls to browse. A green tick means that the logged points met or exceeded that date’s own target. Checklists do not affect it. Tap a recorded date to expand the details. Dates without records are inactive.

## Build on Windows

1. Install [Android Studio](https://developer.android.com/studio) with its standard setup. In SDK Manager install Android SDK Platform 37.0 (or 36) and Android SDK Build-Tools 36.0.0. Use the standard installation folders or set JAVA_HOME and ANDROID_HOME.
2. Extract this project to a short local path such as C:\Daymark. Double-click **Build-Daymark.cmd** in the folder containing settings.gradle. This script uses the installed JDK and Android SDK tools directly and can run offline. Run from the project root.
3. After a successful build, open the **build** folder and find **Daymark.apk**. This is a personal test build. Transfer it by USB to your phone and open it to install. If prompted, allow this installation only for your file manager and revoke that permission afterwards. Keep the same signing key for future updates. This script generates a local test key in %LOCALAPPDATA%\DaymarkBuild unless DAYMARK_TEST_KEY_DIR is set. Never publish the key or use it for a production release.
4. On Android 8 or newer with an updated Android System WebView, turn on aeroplane mode and disable Wi-Fi. Launch Daymark, log a task twice, undo once and tick an item in each list. Close and reopen. Check that the score and ticks remain. Check history after midnight.

For developers with SDK 36, Gradle 8.13 and JDK 17 installed, run `gradle :app:assembleDebug`. Run `node test.cjs` with Node 22 or later for simulated behaviour and source checks. These checks do not run Android or a real WebView.

## Data and limitations

The Android app packages the interface locally, requests no permissions and blocks WebView network access. The base URL is an inert origin for an in-memory HTML document. The app stores a JSON snapshot in app-private SQLite and disables automatic backup. It starts fresh, without importing browser data. Clearing storage or uninstalling removes records. Manual export and restore are pending. No analytics, ads, login, remote server or GitHub Actions.

This is development source. Version 0.1.0 was built on Windows. The 0.2.0 update still needs an Android build and a phone check for the status bar in portrait and landscape. Device testing and production signing remain outstanding. Keep signing credentials and personal records outside this repository.
