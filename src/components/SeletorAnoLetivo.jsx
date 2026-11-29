import { CalendarDays } from 'lucide-react';
import { useAnoLetivo, ANO_INICIAL, anoPadrao } from '../utils/anoLetivo';

// "Ano letivo 2026 ▾": a escolha fica guardada e vale na Home, nas turmas e na Escola PEI.
export default function SeletorAnoLetivo({ padrao, anos: anosComConteudo }) {
  const [escolhido, escolher] = useAnoLetivo();
  const atual = escolhido ?? padrao ?? anoPadrao();
  const anos = [...new Set([...(anosComConteudo || [ANO_INICIAL]), anoPadrao(), atual])].sort((a, b) => a - b);
  return (
    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-sm font-black text-stone-700 dark:text-slate-200 shadow-sm cursor-pointer">
      <CalendarDays className="w-4 h-4 text-amber-600 dark:text-amber-400" />
      <span>Ano letivo</span>
      <select
        value={atual}
        onChange={(e) => escolher(Number(e.target.value))}
        aria-label="Ano letivo"
        className="bg-transparent font-black text-amber-700 dark:text-amber-400 outline-none cursor-pointer"
      >
        {anos.map((a) => <option key={a} value={a} className="text-stone-800">{a}</option>)}
      </select>
    </label>
  );
}
