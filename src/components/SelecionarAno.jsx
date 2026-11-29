import { useState } from 'react';
import { anosDisponiveis } from '../utils/anoLetivo';

// Lista de anos (do atual ate uns 5 a frente) + "Outro ano…" para digitar qualquer ano (ex.: 2040).
export default function SelecionarAno({ value, onChange, className = '' }) {
  const [digitando, setDigitando] = useState(false);
  const [texto, setTexto] = useState('');
  const base = anosDisponiveis(5);
  const anos = [...new Set([...base, Number(value)])].filter(Boolean).sort((a, b) => a - b);

  const confirmar = () => {
    const n = Number(texto);
    if (Number.isInteger(n) && n >= 2026 && n <= 2100) { onChange(n); setDigitando(false); setTexto(''); }
  };

  if (digitando) {
    return (
      <div className="flex gap-2">
        <input autoFocus inputMode="numeric" maxLength={4} value={texto} onChange={(e) => setTexto(e.target.value.replace(/\D/g, ''))}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); confirmar(); } }}
          placeholder="Ex: 2040" className={className} />
        <button type="button" onClick={confirmar} className="px-3 rounded-xl bg-amber-600 text-white text-xs font-bold">OK</button>
        <button type="button" onClick={() => setDigitando(false)} className="px-3 rounded-xl bg-stone-200 dark:bg-slate-800 text-xs font-bold">X</button>
      </div>
    );
  }
  return (
    <select value={value} className={className}
      onChange={(e) => { if (e.target.value === 'outro') setDigitando(true); else onChange(Number(e.target.value)); }}>
      {anos.map((a) => <option key={a} value={a}>{a}</option>)}
      <option value="outro">Outro ano…</option>
    </select>
  );
}
