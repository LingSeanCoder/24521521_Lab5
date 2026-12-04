/**
 * main.jsx — Entry point (Ex1)
 *
 * Imports theme tokens and layout styles before mounting.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/tokens.css';
import './styles/layout.css';

import { App } from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
