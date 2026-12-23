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
import android.webkit.*;
import android.widget.Toast;

import java.io.*;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/index.html";
    private static final int OPEN = 11, SAVE = 12;
    private WebView page;
    private ValueCallback<Uri[]> upload;
    private ByteArrayOutputStream output;
    private String filename;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        page = new WebView(this);
        page.setBackgroundColor(Color.rgb(13,15,21));
        page.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        setContentView(page);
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
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return denied();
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
            page.loadDataWithBaseURL(ORIGIN,html,"text/html","utf-8",ORIGIN);
        }catch(IOException ex){message("Unable to load bundled workspace");finish();}
    }

    private WebResourceResponse denied() {
        return new WebResourceResponse("text/plain","utf-8",404,"Not found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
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
        page.evaluateJavascript("(function(){const d=document.querySelector('dialog[open]');if(d){d.dispatchEvent(new Event('cancel'));return true;}const shade=document.querySelector('.shade');if(shade){shade.click();return true;}if(!document.querySelector('.start')){return 2;}return false;})()",
            value->{if("2".equals(value))recreate(); else if("false".equals(value))finish();});
    }
    @Override protected void onDestroy() {
        if(upload!=null)upload.onReceiveValue(null);
        page.removeJavascriptInterface("StudentDevice");
        page.destroy();
        super.onDestroy();
    }
}

