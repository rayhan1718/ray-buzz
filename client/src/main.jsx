/**
 * React entry point.
 *
 * Provider order matters:
 *   ToastProvider  → notifications available everywhere
 *   CatalogProvider → single catalog fetch shared by navbar, cards and pages
 *   BrowserRouter  → routing (Navbar uses router hooks)
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App.jsx';
import './index.css';
import { ToastProvider } from './components/ui/Toast.jsx';
import { CatalogProvider } from './context/CatalogContext.jsx';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element #root was not found in index.html.');
}

createRoot(container).render(
  <StrictMode>
    <ToastProvider>
      <CatalogProvider>
        <BrowserRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </BrowserRouter>
      </CatalogProvider>
    </ToastProvider>
  </StrictMode>,
);
