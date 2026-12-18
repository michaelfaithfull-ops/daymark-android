# EMerja for Android

Version 0.8.0 lets you archive any checklist and restore it under Archived checklists. Completed items remain in History. Restoring on the same day preserves ticks. Full days between archiving and restoring pause occurrence limits. The original weekdays still apply.

Version 0.7.0 adds custom Daily Essentials checklists between Start of day and End of day. Choose Add checklist, name the list and tap Add item. Edit checklist lets you rename or delete a custom list. Each item has its own schedule. Previous days retain their original checklist names and ticks.

Version 0.6.1 labels the picker **Choose icon**. Screen readers announce each icon name and the current selection.

Version 0.6.0 adds 32 locally drawn icons for Daily Wins. Tap Choose icon below the win name to choose one, or select Automatic for name-based suggestions. Existing wins use Automatic. Manual choices survive renaming.

Version 0.5.1 names the three sections Daily Essentials, Daily Wins and Projects. Version 0.5.0 added weekday schedules, occurrence limits, completion points and project expiry. Install over the existing app with the same signing key to retain local history.

## Projects

Use progress points, completion points or both. To earn points only at 100%, clear the progress field. A 10,000-point project with 500 completion points awards 5,000 at 50% and another 5,500 on finishing. Each day earns the difference between cumulative whole points at the start of the day and the latest entry. Corrections replace the current day’s entry. Progress points lock after starting and completion points lock at 100%. Existing project totals remain progress points.

The optional expiry date is the last local day for progress. Under Expired, tap a project name to extend or clear the date and resume. Expiry or deletion preserves past scores.

## Checklist schedules

Select weekdays separately for each morning or evening item. An optional limit counts scheduled dates from today, including skipped dates. Changing weekdays or the limit starts a new count. Open Other schedules to manage items that are off today or restart an ended item. Existing items repeat daily without a limit. Changes leave previous days intact.

Set a points goal and log activities throughout the day. Morning and evening checklists reset at local midnight without affecting points. History keeps the points and checks from previous days that you opened the app.

## Update from Daymark, ShelbyTrack or EMerja on the original Windows PC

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

This is development source. Versions 0.1.0 and 0.2.0 were built on Windows. Version 0.8.0 still needs device testing. The original package ID, database name, scripts and key paths are retained for updates. Device testing and production signing remain outstanding. Keep signing credentials and personal records outside this repository.
