package com.cns.tooole;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.content.Intent;
import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try { getBridge().getWebView().addJavascriptInterface(new NativeBridge(this), "TooleMaj"); } catch (Throwable t) { }
        getWindow().setBackgroundDrawable(new ColorDrawable(Color.WHITE));
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_PAN);
        try { getBridge().getWebView().getSettings().setTextZoom(100); } catch (Exception e) { }
        try { getBridge().getWebView().setBackgroundColor(Color.WHITE); } catch (Exception e) { }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        try { getBridge().eval("window.dispatchEvent(new Event('sendIntentReceived'))", null); } catch (Exception e) { }
    }
}
