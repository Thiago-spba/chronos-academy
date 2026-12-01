import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { ativarRolarAoAbrir } from './utils/rolarAoAbrir'

ativarRolarAoAbrir()

// A corujinha (tela de carregamento do index.html) fica visivel por cerca de 2,5 s na primeira
// abertura de cada visita, de proposito. Para mudar o tempo, altere TEMPO_CORUJA_MS (0 = sem espera).
const TEMPO_CORUJA_MS = 2500;
let espera = 0;
try {
  if (!sessionStorage.getItem('chronos_coruja_vista')) {
    sessionStorage.setItem('chronos_coruja_vista', '1');
    espera = Math.max(0, TEMPO_CORUJA_MS - performance.now());
  }
} catch { /* sem sessionStorage: abre direto */ }

setTimeout(() => {
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
}, espera);
