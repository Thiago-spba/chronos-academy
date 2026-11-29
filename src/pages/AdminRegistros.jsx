import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, ArrowLeft, Copy, Check } from 'lucide-react';
import BotaoTema from '../components/BotaoTema';
import { db } from '../firebase';
import { auth } from '../firebaseProfessor';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

// O id de cada aula e "aula_" + Date.now() em base36: dai sai a data de criacao.
function quandoFoiCriada(aula) {
  const m = /^aula_([0-9a-z]+)$/i.exec((aula && aula.id) || '');
  const t = m ? parseInt(m[1], 36) : 0;
  return Number.isFinite(t) ? t : 0;
}

const fmtData = (t) => (t ? new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '');

// Lista so para o professor: os registros de aula prontos para copiar e colar na Sala do Futuro.
// Fica no admin (login do professor); a pagina do aluno nao le este campo.
export default function AdminRegistros() {
  const navigate = useNavigate();
  const [autenticado, setAutenticado] = useState(false);
  const [dados, setDados] = useState(null);
  const [filtro, setFiltro] = useState('todas');
  const [copiado, setCopiado] = useState(null);

  useEffect(() => {
    const cancelar = onAuthStateChanged(auth, (user) => {
      if (user && user.email === 'thiago.rpba@gmail.com') {
        setAutenticado(true);
        getDoc(doc(db, 'chronos', 'dados_escola'))
          .then((snap) => setDados(snap.exists() ? snap.data() : {}))
          .catch(() => setDados({}));
      } else {
        if (user) signOut(auth);
        navigate('/admin');
      }
    });
    return () => cancelar();
  }, [navigate]);

  const { lista, turmas } = useMemo(() => {
    const itens = [];
    const ts = [];
    Object.keys(dados || {})
      .filter((id) => id !== '2l' && id !== '1j' && dados[id] && Array.isArray(dados[id].modulos))
      .forEach((id) => {
        const t = dados[id];
        ts.push({ id, nome: `${t.nome || id}${t.disciplina ? ' · ' + t.disciplina : ''}` });
        t.modulos.forEach((m) => (m.aulas || []).forEach((a) => {
          const reg = String(a.registroAula || '').trim();
          if (reg) itens.push({ turmaId: id, turma: t.nome || id, disciplina: t.disciplina || '', modulo: m.titulo || '', aula: a, registro: reg, quando: quandoFoiCriada(a) });
        }));
      });
    itens.sort((a, b) => b.quando - a.quando);
    return { lista: itens, turmas: ts };
  }, [dados]);

  const visiveis = filtro === 'todas' ? lista : lista.filter((i) => i.turmaId === filtro);

  const copiar = async (item) => {
    try {
      await navigator.clipboard.writeText(item.registro);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = item.registro; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (__) { /* sem suporte */ }
      document.body.removeChild(ta);
    }
    setCopiado(item.aula.id);
    setTimeout(() => setCopiado((c) => (c === item.aula.id ? null : c)), 2000);
  };

  if (!autenticado) return <div className="text-center py-20 text-stone-400 font-bold">Verificando acesso...</div>;

  return (
    <div className="animate-fade-in pb-12 max-w-3xl mx-auto px-1">
      <div className="flex items-center justify-between gap-3 mb-6">
        <a href="/admin" className="flex items-center gap-1.5 text-sm font-bold text-stone-500 dark:text-slate-400 hover:text-amber-600"><ArrowLeft className="w-4 h-4" /> Admin</a>
        <BotaoTema />
      </div>
      <div className="flex items-center gap-3 mb-2">
        <span className="w-11 h-11 shrink-0 rounded-2xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-700 dark:text-amber-400"><ClipboardList className="w-5 h-5" /></span>
        <div className="min-w-0">
          <h2 className="text-2xl sm:text-3xl font-black text-stone-800 dark:text-slate-100">Meus registros</h2>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-slate-400">Para copiar e colar na Sala do Futuro. O aluno não vê esta página.</p>
        </div>
      </div>

      <select value={filtro} onChange={(e) => setFiltro(e.target.value)} aria-label="Filtrar por turma"
        className="w-full sm:w-auto my-5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-sm font-bold text-stone-700 dark:text-slate-200">
        <option value="todas">Todas as turmas</option>
        {turmas.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
      </select>

      {dados === null && <p className="text-sm text-stone-400 px-2">Carregando...</p>}
      {dados !== null && visiveis.length === 0 && <p className="text-sm text-stone-400 dark:text-slate-500 px-2">Nenhum registro salvo ainda.</p>}

      <div className="space-y-3">
        {visiveis.map((i) => (
          <div key={i.aula.id} className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="min-w-0">
                <div className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 break-words">{i.turma}{i.disciplina ? ` · ${i.disciplina}` : ''}</div>
                <div className="text-sm font-black text-stone-800 dark:text-slate-100 break-words">{i.aula.titulo || 'Aula'}</div>
                <div className="text-[11px] font-semibold text-stone-400 dark:text-slate-500">{i.modulo}{i.quando ? ` · ${fmtData(i.quando)}` : ''}</div>
              </div>
            </div>
            <p className="text-sm text-stone-700 dark:text-slate-300 leading-relaxed break-words whitespace-pre-wrap mb-3">{i.registro}</p>
            <button type="button" onClick={() => copiar(i)}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-colors ${copiado === i.aula.id ? 'bg-emerald-600' : 'bg-amber-600 hover:bg-amber-700'}`}>
              {copiado === i.aula.id ? <><Check className="w-4 h-4" /> Copiado!</> : <><Copy className="w-4 h-4" /> Copiar</>}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
