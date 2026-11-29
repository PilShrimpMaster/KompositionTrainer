import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { automatischAbgleichen } from './speicher/sync';
import './styles.css';

// Service Worker: App offline verfügbar machen und neue Versionen automatisch laden
registerSW({ immediate: true });

// Speicherstand mit den anderen Geräten abgleichen, falls eingerichtet
automatischAbgleichen();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
