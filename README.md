# EMerja for Android

Version 0.4.0 adds multi-day projects, the peeking turtle and Settings → Help & instructions. Your Daymark or ShelbyTrack history carries over during an in-place update signed with the same key.

## Projects

Under Today → Projects, set a total value and enter the percentage complete to date. On a 200-point project, 25% earns 50 points. Moving from 25% to 40% on another day earns 30 more. The daily entry is the difference between the whole points earned so far and the whole points already earned before today. This carries fractional progress forward. Today’s report replaces earlier reports for today and cannot go below the opening percentage. A project’s value is fixed while it has credited progress. Tap its name to edit or remove it. Removing a project preserves its recorded history.

Set a points goal and log activities throughout the day. Morning and evening checklists reset at local midnight without affecting points. History keeps the points and checks from previous days that you opened the app.

## Update from Daymark or ShelbyTrack on the original Windows PC

Extract the ZIP and double-click **Update-Daymark.cmd**. This uses the existing test key in C:\workspace\DaymarkTestSigning and stops if the key is missing. Press a key at the success prompt to reveal build\EMerja.apk. Copy the APK to your phone and choose Update. If Android refuses the update, keep the existing app installed. Removing it deletes the local records.

Version 0.2.0 fits the WebView inside the system bars and display cutout. In History, use the month controls to browse. A green tick means that the logged points met or exceeded that date’s own target. Checklists do not affect it. Tap a recorded date to expand the details. Dates without records are inactive.

## Build on Windows

1. Install [Android Studio](https://developer.android.com/studio) with its standard setup. In SDK Manager install Android SDK Platform 37.0 (or 36) and Android SDK Build-Tools 36.0.0. Use the standard installation folders or set JAVA_HOME and ANDROID_HOME.
2. Extract this project to a short local path such as C:\Daymark. Double-click **Build-Daymark.cmd** in the folder containing settings.gradle. This script uses the installed JDK and Android SDK tools directly and can run offline. Run from the project root.
3. After a successful build, open the **build** folder and find **EMerja.apk**. This is a personal test build. Transfer it by USB to your phone and open it to install. If prompted, allow this installation only for your file manager and revoke that permission afterwards. Keep the same signing key for future updates. This script generates a local test key in %LOCALAPPDATA%\DaymarkBuild unless DAYMARK_TEST_KEY_DIR is set. Never publish the key or use it for a production release.
4. On Android 8 or newer with an updated Android System WebView, turn on aeroplane mode and disable Wi-Fi. Launch EMerja, log a task twice, undo once and tick an item in each list. Close and reopen. Check that the score and ticks remain. Check history after midnight.

For developers with SDK 36, Gradle 8.13 and JDK 17 installed, run `gradle :app:assembleDebug`. Run `node test.cjs` with Node 22 or later for simulated behaviour and source checks. These checks do not run Android or a real WebView.

## Data and limitations

The Android app packages the interface locally, requests no permissions and blocks WebView network access. The base URL is an inert origin for an in-memory HTML document. The app stores a JSON snapshot in app-private SQLite and disables automatic backup. An in-place Android update reuses the Daymark database. Browser data stays separate. Clearing storage or uninstalling removes records. Manual export and restore are pending. No analytics, ads, login, remote server or GitHub Actions.

This is development source. Versions 0.1.0 and 0.2.0 were built on Windows. Version 0.4.0 still needs an Android build and device testing. The original package ID, database name, scripts and key paths are retained for updates. Device testing and production signing remain outstanding. Keep signing credentials and personal records outside this repository.
