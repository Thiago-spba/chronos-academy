import { useState, useEffect } from 'react';
import { urlDoMaterial } from '../utils/materiaisLocais';
import { Waves, ArrowUpRight } from 'lucide-react';

// Destaque discreto de uma culminancia: link para o projeto + botao que mostra o card (imagem) ou um QR Code gerado do link.
export default function CardCulminancia({ c }) {
  const [aberto, setAberto] = useState(false);
  const [qr, setQr] = useState('');

  useEffect(() => {
    if (!aberto || c.imagem || qr) return;
    import('qrcode')
      .then((m) => m.toDataURL(new URL(urlDoMaterial(c.url), window.location.origin).href, { width: 360, margin: 2 }))
      .then(setQr)
      .catch(() => setQr(''));
  }, [aberto, c.imagem, c.url, qr]);

  return (
    <div className="mt-6">
      <a
        href={urlDoMaterial(c.url)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 dark:from-emerald-950/30 dark:to-sky-950/30 border border-emerald-200/70 dark:border-emerald-900/50 hover:shadow-lg transition-all group"
      >
        <span className="shrink-0 w-11 h-11 rounded-xl bg-emerald-600 flex items-center justify-center text-white"><Waves className="w-5 h-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">{c.rotulo || `Culminância ${c.ano}`}</span>
          <span className="block text-sm sm:text-base font-black text-stone-800 dark:text-slate-100 leading-snug">{c.titulo}</span>
          {c.descricao && <span className="block text-xs text-stone-500 dark:text-slate-400 mt-0.5 leading-snug">{c.descricao}</span>}
        </span>
        <ArrowUpRight className="shrink-0 w-5 h-5 text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </a>
      <button type="button" onClick={() => setAberto((v) => !v)} className="mt-2 ml-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline">
        {aberto ? 'Esconder o QR Code' : 'Ver o card com QR Code'}
      </button>
      {aberto && (c.imagem || qr) && (
        <img
          src={c.imagem || qr}
          alt={`QR Code para ${c.titulo}`}
          loading="lazy"
          className={`mt-3 w-full rounded-2xl border border-stone-200 dark:border-slate-800 shadow-lg ${c.imagem ? 'max-w-xs' : 'max-w-[14rem] bg-white'}`}
        />
      )}
    </div>
  );
}
