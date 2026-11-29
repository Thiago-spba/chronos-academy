import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { School, Plus, Edit3, Trash2, X, Save, ArrowLeft, Eye, EyeOff, ExternalLink } from 'lucide-react';
import BotaoTema from '../components/BotaoTema';
import { Toast } from '../components/Notificacao';
import { db } from '../firebase';
import { auth } from '../firebaseProfessor';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { lerAnoAdmin, salvarAnoAdmin, anosDisponiveis } from '../utils/anoLetivo';
import { PEI_INICIAL } from '../utils/peiInicial';
import AdminCulminancias from '../components/AdminCulminancias';

const gerarId = () => 'pei_' + Date.now().toString(36);
const novoVazio = () => ({ id: '', titulo: '', descricao: '', url: '', disciplina: '', ano: lerAnoAdmin(), ativo: true });

export default function AdminPei() {
  const navigate = useNavigate();
  const [autenticado, setAutenticado] = useState(false);
  const [itens, setItens] = useState(null);
  const [toast, setToast] = useState(null);
  const [formAberto, setFormAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState(novoVazio);

  const inputClass = 'w-full p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-stone-800 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 outline-none text-xs sm:text-sm';

  useEffect(() => {
    const cancelar = onAuthStateChanged(auth, (user) => {
      if (user && user.email === "thiago.rpba@gmail.com") {
        setAutenticado(true);
        carregar();
      } else {
        if (user) signOut(auth); // conta sem permissao: desloga na hora
        navigate('/admin');
      }
    });
    return () => cancelar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  async function carregar() {
    try {
      const snap = await getDoc(doc(db, 'chronos', 'pei'));
      setItens(snap.exists() ? (Array.isArray(snap.data().itens) ? snap.data().itens : []) : PEI_INICIAL);
    } catch (e) {
      console.error(e);
      setItens([]);
    }
  }

  async function gravar(lista) {
    await setDoc(doc(db, 'chronos', 'pei'), { itens: lista });
    setItens(lista);
  }

  const abrirNovo = () => { setForm(novoVazio()); setFormAberto(true); };
  const editar = (i) => { setForm({ ...novoVazio(), ...i }); setFormAberto(true); };

  const salvar = async (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || !form.url.trim() || !form.disciplina.trim()) {
      setToast({ mensagem: 'Preencha título, link e disciplina.', erro: true });
      return;
    }
    setSalvando(true);
    try {
      const item = { ...form, titulo: form.titulo.trim(), disciplina: form.disciplina.trim(), ano: Number(form.ano) };
      const lista = form.id
        ? itens.map((i) => (i.id === form.id ? item : i))
        : [...itens, { ...item, id: gerarId(), ordem: itens.length }];
      await gravar(lista);
      setFormAberto(false);
      setToast({ mensagem: 'Material salvo!' });
    } catch (err) {
      console.error(err);
      setToast({ mensagem: 'Erro ao salvar. Confira se você está logado como admin.', erro: true });
    } finally {
      setSalvando(false);
    }
  };

  const alternar = async (item) => gravar(itens.map((i) => (i.id === item.id ? { ...i, ativo: i.ativo === false } : i)));
  const excluir = async (item) => {
    if (!window.confirm(`Excluir "${item.titulo}"? Só remove o link daqui.`)) return;
    await gravar(itens.filter((i) => i.id !== item.id));
    setToast({ mensagem: 'Material removido.' });
  };

  if (!autenticado || itens === null) {
    return <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-slate-950 font-bold text-stone-700 dark:text-slate-300">Verificando credenciais...</div>;
  }

  const ordenados = [...itens].sort((a, b) => (b.ano || 2026) - (a.ano || 2026) || String(a.disciplina).localeCompare(String(b.disciplina)) || (a.ordem ?? 0) - (b.ordem ?? 0));

  return (
    <div className="animate-fade-in bg-stone-50 dark:bg-slate-950 min-h-screen pb-20">
      {toast && <Toast mensagem={toast.mensagem} erro={toast.erro} onClose={() => setToast(null)} />}
      <div className="bg-white dark:bg-slate-900 border-b border-stone-200 dark:border-slate-800 p-4 sm:p-6 mb-6">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a href="/admin/painel" className="p-2 rounded-xl bg-stone-100 dark:bg-slate-800 text-stone-600 hover:bg-amber-100 hover:text-amber-700 shrink-0"><ArrowLeft className="w-5 h-5" /></a>
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center shrink-0"><School className="w-5 h-5 text-white" /></div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-black text-stone-800 dark:text-slate-100 truncate">Escola PEI</h1>
              <p className="text-[11px] sm:text-xs text-stone-500 dark:text-slate-400 font-semibold truncate">Links que aparecem em /pei</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <BotaoTema />
            <button onClick={abrirNovo} className="bg-amber-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 hover:bg-amber-700 text-xs sm:text-sm">
              <Plus className="w-4 h-4" /> Novo material
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-3 sm:px-4">
        {formAberto && (
          <form onSubmit={salvar} className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 mb-6 space-y-4 shadow-lg">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-black text-stone-800 dark:text-slate-100">{form.id ? 'Editar' : 'Novo'} material</h3>
              <button type="button" onClick={() => setFormAberto(false)} className="p-2 bg-stone-100 dark:bg-slate-800 rounded-full"><X className="w-4 h-4" /></button>
            </div>
            <input required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Título (ex: Casa Inteligente)" className={inputClass} />
            <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição curta (opcional)" className={inputClass} />
            <input required type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="Link https://..." className={inputClass} />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-stone-500 dark:text-slate-400 mb-1 uppercase">Disciplina</label>
                <input list="disciplinas-pei" value={form.disciplina} onChange={(e) => setForm({ ...form, disciplina: e.target.value })} className={inputClass} />
                <datalist id="disciplinas-pei">{[...new Set((itens || []).filter((i) => (Number(i.ano) || 2026) === Number(form.ano)).map((i) => i.disciplina))].filter(Boolean).map((d) => <option key={d} value={d} />)}</datalist>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-500 dark:text-slate-400 mb-1 uppercase">Ano</label>
                <select value={form.ano} onChange={(e) => { salvarAnoAdmin(Number(e.target.value)); setForm({ ...form, ano: Number(e.target.value) }); }} className={inputClass}>
                  {[...new Set([...anosDisponiveis(), Number(form.ano)])].sort().map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" disabled={salvando} className="w-full bg-amber-600 text-white py-3 rounded-xl font-bold hover:bg-amber-700 flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-60">
              <Save className="w-4 h-4" /> {salvando ? 'Salvando...' : 'Salvar'}
            </button>
          </form>
        )}

        <div className="space-y-3">
          {ordenados.length === 0 && <p className="text-sm text-stone-400 dark:text-slate-500 text-center py-10">Nenhum material ainda. Toque em "Novo material".</p>}
          {ordenados.map((item) => (
            <div key={item.id} className="flex items-center gap-3 p-4 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl">
              <div className="min-w-0 flex-1">
                <div className="font-black text-sm text-stone-800 dark:text-slate-100 truncate flex items-center gap-2">
                  {item.titulo}
                  {item.ativo === false && <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-stone-100 dark:bg-slate-800 text-stone-400">Oculto</span>}
                </div>
                <div className="text-[11px] font-bold text-stone-500 dark:text-slate-400">{item.ano || 2026} · {item.disciplina}</div>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline truncate flex items-center gap-1">{item.url} <ExternalLink className="w-3 h-3 shrink-0" /></a>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => alternar(item)} title={item.ativo === false ? 'Mostrar' : 'Ocultar'} className="p-2 text-stone-400 hover:text-amber-600 rounded-lg">{item.ativo === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                <button onClick={() => editar(item)} className="p-2 text-stone-400 hover:text-amber-600 rounded-lg"><Edit3 className="w-4 h-4" /></button>
                <button onClick={() => excluir(item)} className="p-2 text-stone-400 hover:text-red-500 rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>

        <AdminCulminancias avisar={setToast} />
      </div>
    </div>
  );
}
