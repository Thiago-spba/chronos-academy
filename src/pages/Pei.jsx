import { useState, useEffect } from 'react';
import { School, Waves, ArrowUpRight } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { PEI_INICIAL } from '../utils/peiInicial';

// Materiais prontos da escola PEI (links). Ficam no documento chronos/pei, agrupados por ano e disciplina.
export const DISCIPLINAS_PEI = ['Matemática', 'O.E. Matemática', 'Robótica', 'Educação Financeira'];

export default function Pei() {
  const [itens, setItens] = useState(null);
  const [anoEscolhido, setAnoEscolhido] = useState(null);
  const [discEscolhida, setDiscEscolhida] = useState(null);
  const [verCard, setVerCard] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const snap = await getDoc(doc(db, 'chronos', 'pei'));
        setItens(snap.exists() ? (Array.isArray(snap.data().itens) ? snap.data().itens : []) : PEI_INICIAL);
      } catch (e) {
        console.error('Erro ao carregar materiais da PEI:', e);
        setItens(PEI_INICIAL);
      }
    }
    carregar();
  }, []);

  const carregando = itens === null;
  const visiveis = (itens || []).filter((i) => i.ativo !== false);
  const anos = [...new Set([2026, ...visiveis.map((i) => Number(i.ano) || 2026)])].sort((a, b) => b - a);
  const ano = anos.includes(anoEscolhido) ? anoEscolhido : anos[0];
  const doAno = visiveis
    .filter((i) => (Number(i.ano) || 2026) === ano)
    .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  const disciplinas = [...new Set([...DISCIPLINAS_PEI, ...doAno.map((i) => i.disciplina)])].filter(Boolean);
  const primeiraComItens = disciplinas.find((d) => doAno.some((i) => i.disciplina === d)) || disciplinas[0];
  const disc = disciplinas.includes(discEscolhida) ? discEscolhida : primeiraComItens;
  const lista = doAno.filter((i) => i.disciplina === disc);

  return (
    <div className="animate-fade-in pb-12">
      <div className="mb-8 px-2 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-3 mb-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-600 flex items-center justify-center shadow-lg shadow-amber-600/20">
            <School className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-stone-800 dark:text-slate-100 tracking-tight">Escola PEI</h2>
        </div>
        <p className="text-base sm:text-lg text-stone-500 dark:text-slate-400 font-medium max-w-xl mx-auto sm:mx-0">
          Você constrói o seu caminho, no seu ritmo, e o professor caminha ao seu lado.
        </p>
      </div>

      {carregando && <p className="text-sm text-stone-400 dark:text-slate-500 px-2">Carregando...</p>}

      {!carregando && (
        <>
          {anos.length > 1 && (
            <div className="flex flex-wrap gap-2 mb-5 px-1">
              {anos.map((a) => (
                <button
                  key={a}
                  onClick={() => setAnoEscolhido(a)}
                  className={`px-5 py-2 rounded-xl text-sm font-black border transition-colors ${a === ano ? 'bg-amber-600 text-white border-amber-600 shadow-md' : 'bg-white dark:bg-slate-900 text-stone-600 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:border-amber-400'}`}
                >
                  {a}
                </button>
              ))}
            </div>
          )}
          {anos.length === 1 && (
            <p className="px-2 mb-4 text-xs font-black uppercase tracking-widest text-stone-400 dark:text-slate-500">{ano}</p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
            {disciplinas.map((d) => {
              const qtd = doAno.filter((i) => i.disciplina === d).length;
              const ativo = d === disc;
              return (
                <button
                  key={d}
                  onClick={() => setDiscEscolhida(d)}
                  className={`text-left p-3.5 rounded-2xl border transition-all ${ativo ? 'bg-amber-600 border-amber-600 text-white shadow-lg shadow-amber-600/20' : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-stone-700 dark:text-slate-200 hover:border-amber-400'}`}
                >
                  <span className="block text-sm font-black leading-tight">{d}</span>
                  <span className={`block text-[11px] font-bold mt-1 ${ativo ? 'text-amber-100' : 'text-stone-400 dark:text-slate-500'}`}>
                    {qtd} {qtd === 1 ? 'material' : 'materiais'}
                  </span>
                </button>
              );
            })}
          </div>

          {lista.length === 0 ? (
            <p className="text-sm text-stone-400 dark:text-slate-500 px-2">Nenhum material ainda.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {lista.map((f) => (
                <Link
                  key={f.id}
                  to={`/pei/ver?u=${encodeURIComponent(f.url)}&t=${encodeURIComponent(f.titulo)}`}
                  className="group relative bg-white dark:bg-slate-900 rounded-2xl border border-stone-200 dark:border-slate-800 hover:shadow-xl hover:border-amber-400 dark:hover:border-amber-500/50 transition-all p-4 flex flex-col"
                >
                  <ArrowUpRight className="absolute top-3 right-3 w-4 h-4 text-stone-300 dark:text-slate-600 group-hover:text-amber-500 transition-colors" />
                  <h5 className="text-sm font-black text-stone-800 dark:text-slate-100 pr-5 leading-snug line-clamp-3">{f.titulo}</h5>
                  {f.descricao && (
                    <p className="text-xs font-medium text-stone-500 dark:text-slate-400 mt-2 leading-snug line-clamp-3">{f.descricao}</p>
                  )}
                </Link>
              ))}
            </div>
          )}

          <a
            href="https://thiago-spba.github.io/escola-esponja/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-10 flex items-center gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-sky-50 dark:from-emerald-950/30 dark:to-sky-950/30 border border-emerald-200/70 dark:border-emerald-900/50 hover:shadow-lg transition-all group"
          >
            <span className="shrink-0 w-11 h-11 rounded-xl bg-emerald-600 flex items-center justify-center text-white"><Waves className="w-5 h-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10px] font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-400">Eletivas · Culminância 2026</span>
              <span className="block text-sm sm:text-base font-black text-stone-800 dark:text-slate-100 leading-snug">Escola Esponja: o telhado que respira</span>
              <span className="block text-xs text-stone-500 dark:text-slate-400 mt-0.5 leading-snug">Cidade Esponja e telhado verde, com 3D e visão 360°.</span>
            </span>
            <ArrowUpRight className="shrink-0 w-5 h-5 text-emerald-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </a>
          <button
            type="button"
            onClick={() => setVerCard((v) => !v)}
            className="mt-2 ml-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            {verCard ? 'Esconder o card' : 'Ver o card com QR Code'}
          </button>
          {verCard && (
            <img
              src="/escola-esponja-card.jpg"
              alt="Card da culminância Escola Esponja com QR Code para a apresentação"
              loading="lazy"
              className="mt-3 w-full max-w-xs rounded-2xl border border-stone-200 dark:border-slate-800 shadow-lg"
            />
          )}
        </>
      )}
    </div>
  );
}
