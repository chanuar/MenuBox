import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from './router';

const root = document.getElementById('root');
if (!root) throw new Error('No se encontró el nodo raíz de la aplicación.');

// React owns these tags after startup, including navigation between public and noindex pages.
document.head
  .querySelectorAll(
    'title, meta[name="description"], meta[name="theme-color"], meta[name="robots"], ' +
      'meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"], ' +
      'link[rel="icon"], script[type="application/ld+json"]',
  )
  .forEach((tag) => tag.remove());

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
