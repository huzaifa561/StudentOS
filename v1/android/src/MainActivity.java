package app.studentos.planner.trial;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintManager;
import android.util.Base64;
import android.view.View;
import android.view.Gravity;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.webkit.*;
import android.widget.Toast;

import java.io.*;


public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/index.html";
    private static final int OPEN = 11, SAVE = 12;
    private WebView page;
    private FrameLayout root;
    private LinearLayout cover;
    private TextView status;
    private Button retry;
    private boolean ready;
    private final Runnable timeout = this::showRecovery;
    private final Runnable probe = this::probeLauncher;
    private ValueCallback<Uri[]> upload;
    private ByteArrayOutputStream output;
    private String filename;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(16,18,25));
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(root);
        addLaunchCover();
        try {
            page = new WebView(this);
        } catch (RuntimeException unavailable) {
            showRecovery();
            return;
        }
        page.setBackgroundColor(Color.rgb(16,18,25));
        root.addView(page, 0);
        page.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        page.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request.isForMainFrame() && request.hasGesture()) openExternal(request.getUrl());
                return true;
            }
            // A blanket request interceptor also catches WebView's own data: document.
            // Network loads stay disabled. Let WebView handle its local content directly.
            @Override public void onPageFinished(WebView view, String url) {
                if (!ready) {
                    root.removeCallbacks(probe);
                    root.post(probe);
                }
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showRecovery();
            }
            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse error) {
                if (request.isForMainFrame()) showRecovery();
            }
        });
        page.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (upload != null) upload.onReceiveValue(null);
                upload = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
                try { startActivityForResult(intent,OPEN); }
                catch (RuntimeException ex) { upload.onReceiveValue(null); upload=null; }
                return true;
            }
        });
        page.addJavascriptInterface(new Device(), "StudentDevice");
        // Give the bundled page a stable HTTPS origin for IndexedDB, without making an HTTP request.
        try(InputStream input=getAssets().open("index.html")){
            ByteArrayOutputStream buffer=new ByteArrayOutputStream();
            byte[] part=new byte[16384];
            for(int n;(n=input.read(part))!=-1;) buffer.write(part,0,n);
            String policy="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; frame-src 'none'; base-uri 'none'; form-action 'none'";
            String html=buffer.toString("UTF-8").replace("<head>","<head><meta http-equiv=\"Content-Security-Policy\" content=\""+policy+"\">");
            root.postDelayed(timeout, 10000);
            page.loadDataWithBaseURL(ORIGIN, html, "text/html", null, ORIGIN);
        } catch (IOException ex) {
            showRecovery();
        }
    }

    // Keep the synced workspace reachable even if the system WebView cannot start.
    private void addLaunchCover() {
        int pad = (int)(24 * getResources().getDisplayMetrics().density);
        cover = new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL);
        cover.setGravity(Gravity.CENTER);
        cover.setPadding(pad, pad, pad, pad);
        cover.setBackgroundColor(Color.rgb(16,18,25));
        TextView title = new TextView(this);
        title.setText("StudentOS");
        title.setTextSize(32);
        title.setTextColor(Color.WHITE);
        cover.addView(title);
        status = new TextView(this);
        status.setGravity(Gravity.CENTER);
        status.setText("Opening your planner…");
        status.setTextSize(16);
        status.setTextColor(Color.rgb(196,204,224));
        status.setPadding(0, pad, 0, pad);
        cover.addView(status);
        if (!Account.URL.isEmpty()) {
            Button online = new Button(this);
            online.setAllCaps(false);
            online.setText("Open synced workspace");
            online.setTextColor(Color.WHITE);
            online.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.rgb(49,83,205)));
            online.setOnClickListener(v -> openExternal(Uri.parse(Account.URL)));
            cover.addView(online, -1, -2);
        }
        retry = new Button(this);
        retry.setText("Retry offline workspace");
        retry.setAllCaps(false);
        retry.setOnClickListener(v -> recreate());
        retry.setVisibility(View.GONE);
        cover.addView(retry, -1, -2);
        root.addView(cover);
    }

    private void probeLauncher() {
        if (ready || isDestroyed() || isFinishing()) return;
        page.evaluateJavascript("!!(window.StudentDevice && document.querySelector('#root .start button'))",
            value -> {
                if (isDestroyed() || isFinishing()) return;
                if ("true".equals(value)) {
                    ready = true;
                    root.removeCallbacks(timeout);
                    cover.setVisibility(View.GONE);
                    page.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
                    page.requestFocus();
                } else if (retry.getVisibility() == View.GONE) {
                    root.postDelayed(probe, 100);
                }
            });
    }

    private void showRecovery() {
        if (ready || isDestroyed() || isFinishing()) return;
        root.removeCallbacks(timeout);
        root.removeCallbacks(probe);
        status.setText("The offline planner couldn’t start. Your saved data is unchanged.");
        retry.setVisibility(View.VISIBLE);
    }
    private void openExternal(Uri address) {
        if (!"https".equals(address.getScheme()) && !"http".equals(address.getScheme())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW,address).addCategory(Intent.CATEGORY_BROWSABLE)); }
        catch (RuntimeException e) { message("No browser available"); }
    }
    private void message(String s) { runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_SHORT).show()); }
    public final class Device {
        @JavascriptInterface public boolean hasAccount() { return !Account.URL.isEmpty(); }
        @JavascriptInterface public void openAccount() {
            if (hasAccount()) runOnUiThread(()->openExternal(Uri.parse(Account.URL)));
        }
        @JavascriptInterface public void printReport() {
            runOnUiThread(()->{
                PrintManager pm=(PrintManager)getSystemService(PRINT_SERVICE);
                if(pm!=null) pm.print("StudentOS report",page.createPrintDocumentAdapter("Semester report"),null);
            });
        }
        @JavascriptInterface public boolean startFile(String name) {
            if(output!=null) return false;
            output=new ByteArrayOutputStream();
            filename=name.replaceAll("[^a-zA-Z0-9_ .()-]","_");
            return true;
        }
        @JavascriptInterface public void appendFile(String text) {
            if(output==null) return;
            if(text.length()>32768 || output.size()>24*1024*1024) { output=null; message("File too large"); return; }
            byte[] bytes=Base64.decode(text,Base64.NO_WRAP);
            output.write(bytes,0,bytes.length);
        }
        @JavascriptInterface public void finishFile() {
            runOnUiThread(()->{
                if(output==null)return;
                String mime=filename.endsWith(".json")?"application/json":filename.endsWith(".ics")?"text/calendar":"application/octet-stream";
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,filename);
                try{startActivityForResult(intent,SAVE);}catch(RuntimeException e){output=null;message("Unable to open the file picker");}
            });
        }
    }
    @Override public void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        Uri selected=(result==RESULT_OK && data!=null)?data.getData():null;
        if(selected!=null && !"content".equals(selected.getScheme())) selected=null;
        if(request==OPEN && upload!=null) {
            upload.onReceiveValue(selected==null?null:new Uri[]{selected}); upload=null;
        } else if(request==SAVE && output!=null) {
            final Uri target=selected;
            final ByteArrayOutputStream bytes=output;
            output=null;
            if(target!=null)new Thread(()->{
                try(OutputStream stream=getContentResolver().openOutputStream(target,"wt")){
                    if(stream==null)throw new IOException();
                    bytes.writeTo(stream);
                    message("Saved");
                }catch(Exception ex){message("Export failed");}
            }).start();
        }
    }
    @Override public void onBackPressed(){
        if (!ready) { finish(); return; }
        page.evaluateJavascript("(function(){const d=document.querySelector('dialog[open]');if(d){d.dispatchEvent(new Event('cancel'));return true;}const shade=document.querySelector('.shade');if(shade){shade.click();return true;}if(!document.querySelector('.start')){return 2;}return false;})()",
            value->{if("2".equals(value))recreate(); else if("false".equals(value))finish();});
    }
    @Override protected void onDestroy() {
        if(upload!=null)upload.onReceiveValue(null);
        root.removeCallbacks(probe);
        root.removeCallbacks(timeout);
        if (page != null) {
            root.removeView(page);
            page.removeJavascriptInterface("StudentDevice");
            page.destroy();
        }
        super.onDestroy();
    }
}
