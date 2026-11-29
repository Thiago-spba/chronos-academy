import { useState, useEffect } from 'react';
import { School, ExternalLink, Sparkles } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { PEI_INICIAL } from '../utils/peiInicial';

// Materiais prontos da escola PEI (links). Ficam no documento chronos/pei, agrupados por ano e disciplina.
export const DISCIPLINAS_PEI = ['Matemática', 'O.E. Matemática', 'Robótica', 'Educação Financeira'];

export default function Pei() {
  const [itens, setItens] = useState(null);
  const [anoEscolhido, setAnoEscolhido] = useState(null);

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

  return (
    <div className="animate-fade-in pb-12">
      <div className="mb-8 px-2">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-amber-700 dark:text-amber-400 text-xs font-black uppercase tracking-widest mb-4 shadow-sm">
          <School className="w-4 h-4" /> Escola PEI
        </div>
        <h3 className="text-2xl font-black text-stone-800 dark:text-slate-100">Materiais de apoio</h3>
        <p className="text-sm text-stone-500 dark:text-slate-400 mt-1">Escolha o ano e a disciplina. Estude no seu ritmo, sem login.</p>
      </div>

      {carregando && <p className="text-sm text-stone-400 dark:text-slate-500 px-2">Carregando...</p>}

      {!carregando && (
        <>
          <div className="flex flex-wrap gap-2 mb-8 px-1">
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

          <div className="space-y-10">
            {disciplinas.map((d) => {
              const lista = doAno.filter((i) => i.disciplina === d);
              return (
                <section key={d}>
                  <h4 className="text-lg font-black text-stone-800 dark:text-slate-100 mb-4 px-2">{d}</h4>
                  {lista.length === 0 ? (
                    <p className="text-sm text-stone-400 dark:text-slate-500 px-2">Nenhum material ainda.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {lista.map((f) => (
                        <Link
                          key={f.id}
                          to={`/pei/ver?u=${encodeURIComponent(f.url)}&t=${encodeURIComponent(f.titulo)}`}
                          className="group bg-white dark:bg-slate-900 rounded-[2rem] border border-stone-200 dark:border-slate-800 hover:shadow-2xl hover:border-amber-400 dark:hover:border-amber-500/50 transition-all duration-300 flex flex-col p-6"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <h5 className="text-lg font-black text-stone-800 dark:text-slate-100 pr-3">{f.titulo}</h5>
                            <Sparkles className="w-5 h-5 shrink-0 text-stone-300 dark:text-slate-600 group-hover:text-amber-500 transition-colors" />
                          </div>
                          {f.descricao && <p className="text-sm font-medium text-stone-500 dark:text-slate-400 mb-4">{f.descricao}</p>}
                          <div className="flex items-center gap-2 text-sm font-bold text-amber-600 dark:text-amber-400 group-hover:gap-3 transition-all pt-4 mt-auto border-t border-stone-100 dark:border-slate-800">
                            Abrir material <ExternalLink className="w-4 h-4" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
