import { useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';

// Mostra um material da PEI dentro do proprio Chronos (sem sair do site).
export default function PeiVer() {
  const [params] = useSearchParams();
  const url = params.get('u') || '';
  const titulo = params.get('t') || 'Material';
  const valido = /^https:\/\//i.test(url) || /^\/materiais\//.test(url);

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between gap-3 mb-3 px-1">
        <Link to="/pei" className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 hover:text-amber-600 text-sm font-bold">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        <p className="text-sm font-black text-stone-700 dark:text-slate-200 truncate">{titulo}</p>
        {valido && (
          <a href={url} target="_blank" rel="noopener noreferrer" title="Abrir em outra aba" className="p-2 rounded-xl bg-stone-100 dark:bg-slate-800 text-stone-500 hover:text-amber-600">
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
      {valido ? (
        <iframe
          src={url}
          title={titulo}
          className="w-full rounded-2xl border border-stone-200 dark:border-slate-800 bg-white"
          style={{ height: 'calc(100dvh - 9.5rem)' }}
          allow="fullscreen; clipboard-write"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads allow-modals"
        />
      ) : (
        <p className="text-sm text-stone-500 px-2">Link inválido.</p>
      )}
    </div>
  );
}
