import React from 'react';
import ReactDOM from 'react-dom/client';
import RouteApp from './RouteApp';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <RouteApp />
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>
);

