import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Fontes auto-hospedadas (PR 6.1) — pesos efetivamente usados
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/outfit/800.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';

// Fundação visual (PR 6.1) — importado DEPOIS do index.css: vence por ordem na cascata
import './styles/tokens.css';
import './styles/components.css';
import './styles/dashboard.css';
import './styles/dossier.css';
import './styles/print-executive.css';
// Acabamento operacional do painel, por último para prevalecer na cascata.
import './styles/maturity-2026.css';
// Polimento preliminar do retorno do sistema, importado por último na cascata.
import './styles/return-polish-2026.css';
import './styles/finance.css';
import './styles/finance-polish.css';
import './styles/attendance-estimates.css';

import App from './App.jsx';
import ClimateSurveyPage from './components/ClimateSurveyPage.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

// Consolidação tipográfica e mobile, aplicada por último para preservar a base.
import './styles/visual-polish-2026.css';


const surveyDesignation = new URLSearchParams(window.location.search).get('levantamento');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      {surveyDesignation ? <ClimateSurveyPage /> : <App />}
    </ErrorBoundary>
  </StrictMode>
);
