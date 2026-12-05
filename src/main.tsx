import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/bricolage-grotesque';
import { App } from './App';
import { StoreProvider } from './state/store';
import './styles.css';

// HashRouter keeps routes after "#", so a refresh works on any static file server.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </HashRouter>
  </StrictMode>,
);
