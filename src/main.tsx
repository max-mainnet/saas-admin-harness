import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

async function enableMockingIfConfigured() {
  if (import.meta.env.VITE_USE_MOCK === 'false') {
    return;
  }
  const { startMockWorker } = await import('./mocks/browser');
  await startMockWorker();
}

void enableMockingIfConfigured().then(() => {
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    throw new Error('Root element #root not found');
  }
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
