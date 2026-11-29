import { useState, useEffect } from 'react';

// Quem abre o site sempre ve o ano atual (do calendario). Se o visitante trocar o ano,
// vale so naquela aba (sessionStorage); ao abrir o link de novo, volta ao ano atual.
// O professor (admin) tem a propria escolha, lembrada no aparelho (localStorage).
const CHAVE = 'chronos_ano_letivo';
const EVENTO = 'chronos-ano-letivo';
const CHAVE_ADMIN = 'chronos_ano_admin';
export const ANO_INICIAL = 2026;

export function anoPadrao() {
  return Math.max(ANO_INICIAL, new Date().getFullYear());
}

export function lerAnoAdmin() {
  try {
    const n = Number(localStorage.getItem(CHAVE_ADMIN));
    return Number.isInteger(n) && n >= ANO_INICIAL ? n : anoPadrao();
  } catch (_) { return anoPadrao(); }
}

export function salvarAnoAdmin(ano) {
  try { localStorage.setItem(CHAVE_ADMIN, String(ano)); } catch (_) { /* ok */ }
}

export function lerAnoLetivo() {
  try {
    const n = Number(sessionStorage.getItem(CHAVE));
    return Number.isInteger(n) && n >= ANO_INICIAL ? n : null;
  } catch (_) {
    return null;
  }
}

export function salvarAnoLetivo(ano) {
  try { sessionStorage.setItem(CHAVE, String(ano)); } catch (_) { /* sem armazenamento: so nao lembra */ }
  window.dispatchEvent(new Event(EVENTO));
}

// Anos disponiveis para escolher: de 2026 ate o ano seguinte ao do calendario (pelo menos 2027).
export function anosDisponiveis(a_frente = 2) {
  const fim = Math.max(ANO_INICIAL + a_frente, new Date().getFullYear() + a_frente);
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
        return () => {
      window.removeEventListener(EVENTO, atualizar);
          };
  }, []);
  return [ano, salvarAnoLetivo];
}
