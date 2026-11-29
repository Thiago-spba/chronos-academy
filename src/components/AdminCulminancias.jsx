import { useState, useEffect } from 'react';
import { Waves, Plus, Edit3, Trash2, X, Save, Eye, EyeOff } from 'lucide-react';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { lerAnoAdmin, salvarAnoAdmin, anosDisponiveis } from '../utils/anoLetivo';
import { CULMINANCIAS_INICIAL } from '../utils/peiInicial';

const novoVazio = () => ({ id: '', rotulo: '', titulo: '', descricao: '', url: '', imagem: '', ano: lerAnoAdmin(), ativo: true });

// Gerenciar as culminancias que aparecem no fim da pagina /pei (documento chronos/culminancias).
export default function AdminCulminancias({ avisar }) {
  const [lista, setLista] = useState(null);
  const [aberto, setAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [form, setForm] = useState(novoVazio);

  const inputClass = 'w-full p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-stone-800 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/50 outline-none text-xs sm:text-sm';

  useEffect(() => {
    getDoc(doc(db, 'chronos', 'culminancias'))
      .then((snap) => setLista(snap.exists() ? (Array.isArray(snap.data().itens) ? snap.data().itens : []) : CULMINANCIAS_INICIAL))
      .catch(() => setLista(CULMINANCIAS_INICIAL));
  }, []);

  async function gravar(nova) {
    await setDoc(doc(db, 'chronos', 'culminancias'), { itens: nova });
    setLista(nova);
  }

  const salvar = async (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || !/^https:\/\//i.test(form.url.trim())) {
      avisar({ mensagem: 'Preencha o título e um link que comece com https://', erro: true });
      return;
    }
    setSalvando(true);
    try {
      const item = { ...form, titulo: form.titulo.trim(), url: form.url.trim(), imagem: form.imagem.trim(), ano: Number(form.ano) };
      const nova = form.id ? lista.map((i) => (i.id === form.id ? item : i)) : [...lista, { ...item, id: 'cul_' + Date.now().toString(36) }];
      await gravar(nova);
      setAberto(false);
      avisar({ mensagem: 'Culminância salva!' });
    } catch (err) {
      console.error(err);
      avisar({ mensagem: 'Erro ao salvar. Confira se você está logado como admin.', erro: true });
    } finally {
      setSalvando(false);
    }
  };

  const alternar = (item) => gravar(lista.map((i) => (i.id === item.id ? { ...i, ativo: i.ativo === false } : i)));
  const excluir = async (item) => {
    if (!window.confirm(`Excluir "${item.titulo}"? Só remove daqui, o projeto continua no ar.`)) return;
    await gravar(lista.filter((i) => i.id !== item.id));
  };

  if (lista === null) return null;

  return (
    <div className="mt-10">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0"><Waves className="w-4 h-4 text-white" /></div>
          <div className="min-w-0">
            <h2 className="text-base font-black text-stone-800 dark:text-slate-100">Culminâncias</h2>
            <p className="text-[11px] text-stone-500 dark:text-slate-400 font-semibold">Destaques no fim de /pei, com QR Code</p>
          </div>
        </div>
        <button onClick={() => { setForm(novoVazio()); setAberto(true); }} className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 hover:bg-emerald-700 text-xs sm:text-sm shrink-0">
          <Plus className="w-4 h-4" /> Nova culminância
        </button>
      </div>

      {aberto && (
        <form onSubmit={salvar} className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-3xl p-5 mb-4 space-y-3 shadow-lg">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-black text-stone-800 dark:text-slate-100">{form.id ? 'Editar' : 'Nova'} culminância</h3>
            <button type="button" onClick={() => setAberto(false)} className="p-2 bg-stone-100 dark:bg-slate-800 rounded-full"><X className="w-4 h-4" /></button>
          </div>
          <input value={form.rotulo} onChange={(e) => setForm({ ...form, rotulo: e.target.value })} placeholder="Rótulo pequeno (ex: Eletivas · Culminância 2027)" className={inputClass} />
          <input required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} placeholder="Título do projeto" className={inputClass} />
          <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} placeholder="Descrição curta (opcional)" className={inputClass} />
          <input required type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="Link do projeto https://..." className={inputClass} />
          <input type="url" value={form.imagem} onChange={(e) => setForm({ ...form, imagem: e.target.value })} placeholder="Link da imagem do card (opcional; sem ele o QR Code é gerado sozinho)" className={inputClass} />
          <div>
            <label className="block text-[11px] font-bold text-stone-500 dark:text-slate-400 mb-1 uppercase">Ano</label>
            <select value={form.ano} onChange={(e) => { salvarAnoAdmin(Number(e.target.value)); setForm({ ...form, ano: Number(e.target.value) }); }} className={inputClass}>
              {[...new Set([...anosDisponiveis(), Number(form.ano)])].sort().map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <button type="submit" disabled={salvando} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 flex items-center justify-center gap-2 text-xs sm:text-sm disabled:opacity-60">
            <Save className="w-4 h-4" /> {salvando ? 'Salvando...' : 'Salvar'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {lista.length === 0 && <p className="text-sm text-stone-400 dark:text-slate-500 text-center py-6">Nenhuma culminância cadastrada.</p>}
        {lista.map((item) => (
          <div key={item.id} className="flex items-center gap-3 p-4 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl">
            <div className="min-w-0 flex-1">
              <div className="font-black text-sm text-stone-800 dark:text-slate-100 truncate flex items-center gap-2">
                {item.titulo}
                {item.ativo === false && <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-stone-100 dark:bg-slate-800 text-stone-400">Oculta</span>}
              </div>
              <div className="text-[11px] font-bold text-stone-500 dark:text-slate-400">{item.ano}</div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 truncate">{item.url}</div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={() => alternar(item)} title={item.ativo === false ? 'Mostrar' : 'Ocultar'} className="p-2 text-stone-400 hover:text-emerald-600 rounded-lg">{item.ativo === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
              <button onClick={() => { setForm({ ...novoVazio(), ...item }); setAberto(true); }} className="p-2 text-stone-400 hover:text-emerald-600 rounded-lg"><Edit3 className="w-4 h-4" /></button>
              <button onClick={() => excluir(item)} className="p-2 text-stone-400 hover:text-red-500 rounded-lg"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
