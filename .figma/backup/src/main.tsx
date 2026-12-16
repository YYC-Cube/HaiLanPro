import * as React from 'react'
import * as ReactDOM from 'react-dom/client'
import App from './app/App'
import './styles/index.css'

// Register audit test suite for console access (dev only, tree-shaken in prod)
// Wrapped in try/catch and setTimeout to never block initial render
try {
  setTimeout(() => {
    import('./__tests__/hailan-audit-tests').catch(() => {
      // Audit tests are optional; ignore if not available
    });
  }, 3000);
} catch {
  // Silently ignore
}

// Register P2 阶段总结（开发环境，延迟显示）
try {
  setTimeout(() => {
    import('./app/__tests__/hailan-p2-summary').catch(() => {
      // P2 summary is optional; ignore if not available
    });
  }, 5000);
} catch {
  // Silently ignore
}

// Global error capture - silently handle Figma iframe communication errors
window.onerror = function(message, source, lineno, colno, error) {
  // Suppress Figma iframe message port errors (IframeMessageAbortError)
  const msg = String(message);
  if (
    msg.includes('IframeMessageAbortError') ||
    msg.includes('message port was destroyed') ||
    msg.includes('figma.com')
  ) {
    // Figma platform internal error, not application error
    return true; // Prevent default error handling
  }
  
  console.error('[Global Error]', { message, source, lineno, colno, error });
};

window.onunhandledrejection = function(event) {
  // Suppress Figma iframe communication rejections
  const reason = String(event.reason);
  if (
    reason.includes('IframeMessageAbortError') ||
    reason.includes('message port was destroyed') ||
    reason.includes('figma.com')
  ) {
    event.preventDefault(); // Prevent default error handling
    return;
  }
  
  console.error('[Unhandled Rejection]', event.reason);
};

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error('Fatal: Root element not found');
} else {
  try {
    ReactDOM.createRoot(rootElement).render(
      <App />
    );
  } catch (err) {
    console.error('[HaiLan] Fatal render error:', err);
    rootElement.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:system-ui;padding:24px;background:#f8fafc">
        <div style="max-width:400px;text-align:center;background:#fff;padding:32px;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.1)">
          <h2 style="margin:0 0 8px;color:#1e293b">Application Error</h2>
          <p style="color:#64748b;margin:0 0 16px">An unexpected error occurred during initialization.</p>
          <button onclick="location.reload()" style="background:#1a365d;color:#fff;border:none;padding:12px 24px;border-radius:8px;cursor:pointer;font-size:14px">
            Refresh Page
          </button>
        </div>
      </div>
    `;
  }
}