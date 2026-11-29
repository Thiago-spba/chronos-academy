import { useState, useEffect } from 'react';

// Ano letivo escolhido pelo visitante, lembrado neste aparelho (localStorage).
const CHAVE = 'chronos_ano_letivo';
const EVENTO = 'chronos-ano-letivo';
export const ANO_INICIAL = 2026;

export function lerAnoLetivo() {
  try {
    const n = Number(localStorage.getItem(CHAVE));
    return Number.isInteger(n) && n >= ANO_INICIAL ? n : null;
  } catch (_) {
    return null;
  }
}

export function salvarAnoLetivo(ano) {
  try { localStorage.setItem(CHAVE, String(ano)); } catch (_) { /* sem armazenamento: so nao lembra */ }
  window.dispatchEvent(new Event(EVENTO));
}

// Anos disponiveis para escolher: de 2026 ate o ano seguinte ao do calendario (pelo menos 2027).
export function anosDisponiveis() {
  const fim = Math.max(ANO_INICIAL + 2, new Date().getFullYear() + 2);
  const anos = [];
  for (let a = ANO_INICIAL; a <= fim; a++) anos.push(a);
  return anos;
}

// Devolve [anoEscolhido (ou null se ainda nao escolheu), escolher(ano)].
export function useAnoLetivo() {
  const [ano, setAno] = useState(lerAnoLetivo);
  useEffect(() => {
    const atualizar = () => setAno(lerAnoLetivo());
    window.addEventListener(EVENTO, atualizar);
    window.addEventListener('storage', atualizar);
    return () => {
      window.removeEventListener(EVENTO, atualizar);
      window.removeEventListener('storage', atualizar);
    };
  }, []);
  return [ano, salvarAnoLetivo];
}
