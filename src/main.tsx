// Safe fetch override mechanism for sandboxed iframe environments
let originalFetch = window.fetch;
try {
  Object.defineProperty(window, 'fetch', {
    get() { return originalFetch; },
    set(val) { originalFetch = val; },
    configurable: true,
    enumerable: true
  });
  Object.defineProperty(self, 'fetch', {
    get() { return originalFetch; },
    set(val) { originalFetch = val; },
    configurable: true,
    enumerable: true
  });
  Object.defineProperty(globalThis, 'fetch', {
    get() { return originalFetch; },
    set(val) { originalFetch = val; },
    configurable: true,
    enumerable: true
  });
} catch (e) {
  console.warn("Failed to safely polyfill fetch descriptor:", e);
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
