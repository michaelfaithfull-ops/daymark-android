package app.daymark.offline;

import android.app.Activity;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.FrameLayout;
import android.webkit.*;
import android.widget.TextView;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private WebView page;
    private Store store;

    // Only the packaged HTML runs in this view. No external navigation or frames.
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        try (InputStream source = getAssets().open("index.html")) {
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            byte[] block = new byte[8192];
            int count;
            while ((count = source.read(block)) != -1) buffer.write(block, 0, count);
            store = new Store(openOrCreateDatabase("daymark.db", MODE_PRIVATE, null));
            page = new WebView(this);
            WebSettings settings = page.getSettings();
            settings.setBlockNetworkLoads(true);
            settings.setAllowContentAccess(false);
            settings.setAllowFileAccess(false);
            settings.setJavaScriptEnabled(true);
            page.setWebChromeClient(new WebChromeClient());
            page.setWebViewClient(new WebViewClient() {
                @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                    return true;
                }
            });
            page.addJavascriptInterface(store, "DaymarkStore");
            // Resize the WebView itself. Padding its document surface does not
            // reliably move the page below the status bar on edge-to-edge phones.
            FrameLayout frame = new FrameLayout(this);
            frame.setBackgroundColor(0xffffffff);
            frame.addView(page, new FrameLayout.LayoutParams(-1, -1));
            if (Build.VERSION.SDK_INT >= 30) {
                getWindow().setDecorFitsSystemWindows(false);
                frame.setOnApplyWindowInsetsListener((view, insets) -> {
                    android.graphics.Insets safe = insets.getInsets(
                            WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                            | WindowInsets.Type.ime());
                    view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                    return WindowInsets.CONSUMED;
                });
            } else {
                // Older versions fit the content to the system bars by default.
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
                getWindow().setStatusBarColor(0xffffffff);
            }
            setContentView(frame);
            if (Build.VERSION.SDK_INT >= 30) {
                WindowInsetsController controller = getWindow().getInsetsController();
                int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                if (controller != null) controller.setSystemBarsAppearance(light, light);
                frame.requestApplyInsets();
            }
            page.loadDataWithBaseURL("https://daymark.invalid/", buffer.toString("UTF-8"),
                                      "text/html", "UTF-8", null);
        } catch (IOException | RuntimeException failure) {
            TextView warning = new TextView(this);
            warning.setText("ShelbyTrack could not open. Check free space and Android System WebView, then retry. Clearing app storage will erase your history.");
            warning.setPadding(48, 160, 48, 48);
            setContentView(warning);
        }
    }

    @Override protected void onDestroy() {
        if (page != null) {
            page.removeJavascriptInterface("DaymarkStore");
            page.destroy();
        }
        if (store != null) store.close();
        super.onDestroy();
    }

    // Atomic snapshots are split into UTF-8 byte chunks to avoid large CursorWindow rows.
    public static final class Store {
        private final SQLiteDatabase db;
        Store(SQLiteDatabase db) {
            this.db = db;
            db.execSQL("CREATE TABLE IF NOT EXISTS state (part INTEGER PRIMARY KEY, data BLOB NOT NULL)");
        }
        @JavascriptInterface public synchronized String read() {
            try (Cursor c = db.rawQuery("SELECT data FROM state ORDER BY part", null)) {
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                while (c.moveToNext()) {
                    byte[] chunk = c.getBlob(0);
                    bytes.write(chunk, 0, chunk.length);
                }
                return new String(bytes.toByteArray(), StandardCharsets.UTF_8);
            } catch (RuntimeException e) { return null; }
        }
        @JavascriptInterface public synchronized boolean save(String json) {
            try {
                byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                db.beginTransaction();
                try {
                    db.execSQL("DELETE FROM state");
                    for (int i = 0; i < bytes.length; i += 65536) {
                        byte[] chunk = java.util.Arrays.copyOfRange(bytes, i, Math.min(i+65536, bytes.length));
                        db.execSQL("INSERT INTO state VALUES (?,?)", new Object[]{i,chunk});
                    }
                    db.setTransactionSuccessful();
                } finally { db.endTransaction(); }
                return true;
            } catch (RuntimeException e) { return false; }
        }
        synchronized void close() { db.close(); }
    }
}
