import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

let heartbeatStarted = false;

function pingMockActivate(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  navigator.serviceWorker.controller?.postMessage('MOCK_ACTIVATE');
}

function startKeepAlive(): void {
  if (heartbeatStarted || typeof window === 'undefined') return;
  heartbeatStarted = true;

  // Re-activate client ID whenever the tab regains focus after SW idle eviction
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      pingMockActivate();
    }
  });

  // Periodic keepalive prevents Chrome from evicting the idle Service Worker
  window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      pingMockActivate();
    }
  }, 20_000);
}

export async function startMockWorker(): Promise<void> {
  await worker.start({
    onUnhandledRequest: 'bypass',
    quiet: true,
  });
  pingMockActivate();
  startKeepAlive();
}

export async function ensureMockWorkerActive(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }
  if (navigator.serviceWorker.controller) {
    pingMockActivate();
    await new Promise((resolve) => window.setTimeout(resolve, 60));
    return;
  }
  await startMockWorker();
}
