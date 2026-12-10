// Global styles load first so component-level styles always follow them in the cascade.
// Order matters: Tailwind declares the cascade layers that main.scss contributes to.
import '@fontsource-variable/manrope';
import '@/styles/tailwind.css';
import '@/styles/main.scss';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from '@/app/App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element "#root" not found in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
