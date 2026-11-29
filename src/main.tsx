import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  const isIgnorablePreviewRejection = (text: string) =>
    /WebSocket closed without opened|@vite\/client|websocket|ws:|wss:|hmr|vite|socket|network|abort|timeout|fetch|503|429/i.test(
      text
    );

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const message =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
          ? reason
          : String(reason ?? '');
    const stack = reason instanceof Error && reason.stack ? reason.stack : '';

    if (
      isIgnorablePreviewRejection(message) ||
      isIgnorablePreviewRejection(stack) ||
      isIgnorablePreviewRejection(String(reason ?? '')) ||
      !reason
    ) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
  });

  window.addEventListener('error', (event) => {
    const msg = event.message || '';
    const filename = event.filename || '';
    const stack =
      event.error instanceof Error && event.error.stack
        ? event.error.stack
        : '';
    if (
      /WebSocket closed without opened|@vite\/client|websocket|ws:|wss:|hmr|vite|socket/i.test(
        msg
      ) ||
      /@vite\/client/i.test(filename) ||
      /WebSocket closed without opened|@vite\/client/i.test(stack)
    ) {
      event.preventDefault();
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
