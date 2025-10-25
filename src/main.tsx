import { StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import './index.css';
import './i18n';
import { router } from './routes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<div className="p-4">Loading…</div>}>
      <RouterProvider router={router} />
    </Suspense>
  </StrictMode>,
);
