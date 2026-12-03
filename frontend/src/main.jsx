import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { VialaProvider } from './context/VialaContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <VialaProvider>
      <App />
    </VialaProvider>
  </StrictMode>
);
