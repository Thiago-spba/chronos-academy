import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAnoLetivo, anoPadrao } from '../utils/anoLetivo';
import SeletorAnoLetivo from '../components/SeletorAnoLetivo';
import { ArrowRight, ScrollText, MonitorPlay, Target, Award, Lightbulb, ChevronDown, Sparkles, Bell, Calculator, Atom, School } from 'lucide-react';
import AnuncioPopup from '../components/AnuncioPopup';
import NomesFlutuantes from '../components/NomesFlutuantes';
import { db } from '../firebase';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';

// O id de cada aula e "aula_" + Date.now() em base36 (veja gerarId no painel do professor),
// entao da pra descobrir quando ela foi criada sem precisar de um campo de data separado.
function quandoFoiCriada(aula) {
  const m = /^aula_([0-9a-z]+)$/i.exec((aula && aula.id) || '');
  if (!m) return 0;
  const t = parseInt(m[1], 36);
  return Number.isFinite(t) ? t : 0;
}

const turmas = [
  // Matemática (nova) fica em primeiro: a turma mais recente aparece antes das demais.
  { id: '2hmatematica', grupo: 'fgb', serie: '2ª Série H', disciplina: 'Matemática', curso: 'Novo Ensino Médio', icone: Calculator, corBadge: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800' },
  { id: '2h', grupo: 'fgb', serie: '2ª Série H', disciplina: 'História', curso: 'Novo Ensino Médio', icone: ScrollText, corBadge: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' },
  { id: '2l', grupo: 'fgb', serie: '2ª Série L', disciplina: 'História', curso: 'Novo Ensino Médio', icone: ScrollText, corBadge: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' },
  { id: '1g', grupo: 'fgb', serie: '1ª Série G', disciplina: 'História', curso: 'Novo Ensino Médio', icone: ScrollText, corBadge: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' },
  { id: '1j', grupo: 'fgb', serie: '1ª Série J', disciplina: 'História', curso: 'Novo Ensino Médio', icone: ScrollText, corBadge: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800' },
  { id: '2c-dev', grupo: 'ftp', serie: '2ª Série C', disciplina: 'Desenvolvimento de Sistemas', curso: 'Novo Ensino Médio (Hab. Profissional)', icone: MonitorPlay, corBadge: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800' },
  { id: '2c-carr', grupo: 'ftp', serie: '2ª Série C', disciplina: 'Carreira e Competências', curso: 'Novo Ensino Médio (Hab. Profissional)', icone: Target, corBadge: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800' }
];

// Turmas criadas no painel (ex.: Física) que ainda não estão na lista fixa acima ganham card sozinhas.
// Só lê chronos/dados_escola; as turmas fixas continuam exatamente como antes.
function turmaAutomatica(id, dados) {
  const nome = String((dados && dados.nome) || id).trim();
  const disc = String((dados && dados.disciplina) || '').trim();
  const t = (nome + ' ' + disc).toLowerCase();
  const fisica = /f[ií]sica/.test(t);
  const mat = /matem[aá]tica/.test(t);
  const tecnica = dados && dados.grupo === 'ftp';
  return {
    id,
    grupo: tecnica ? 'ftp' : 'fgb',
    serie: nome,
    disciplina: disc || (fisica ? 'Física' : mat ? 'Matemática' : 'Turma'),
    curso: tecnica ? 'Novo Ensino Médio (Hab. Profissional)' : 'Novo Ensino Médio',
    icone: tecnica ? MonitorPlay : fisica ? Atom : mat ? Calculator : ScrollText,
    corBadge: tecnica
      ? 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800'
      : fisica
      ? 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800'
      : 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
    automatica: true,
  };
}

const grupos = [
  { id: 'fgb', sigla: 'FGB', titulo: 'Formação Geral Básica' },
  { id: 'ftp', sigla: 'FTP', titulo: 'Formação Técnica e Profissional' }
];

const frasesPsicologia = [
  "A história explica de onde viemos; a tecnologia programa o seu futuro.",
  "O cérebro é um músculo: o esforço de hoje constrói a sua inteligência de amanhã.",
  "Não decore. Conecte ideias, entenda o porquê e aplique no seu projeto de vida.",
  "Protagonismo: você não é apenas um aluno, é o desenvolvedor do seu próprio caminho."
];

// Frase do cartao "Escola PEI": alterna entre duas mensagens, com troca suave a cada 6 segundos.
const FRASES_PEI = [
  'Estude no seu ritmo, com o professor sempre por perto.',
  'Aprender é uma jornada: você conduz, o professor orienta.',
];

function FraseRotativa() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % FRASES_PEI.length), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <p key={i} className="animate-fade-in text-sm text-stone-500 dark:text-slate-400 mt-1 min-h-[2.5rem]">
      {FRASES_PEI[i]}
    </p>
  );
}

export default function Home() {
  // Mensagem motivacional da semana (gerada por IA no painel do professor).
  // Enquanto não houver uma gerada, mostra uma frase fixa como reserva.
  const [mensagemSemana, setMensagemSemana] = useState(null);
  const [textoDigitado, setTextoDigitado] = useState('');
  const [painelAberto, setPainelAberto] = useState(false);
  const [sobreAberto, setSobreAberto] = useState(false);
  const [ultimasAulas, setUltimasAulas] = useState([]);
  const [recentesAberto, setRecentesAberto] = useState(false);
  const [avisoAtivo, setAvisoAtivo] = useState(false);
  const [turmasExtras, setTurmasExtras] = useState([]);
  const [anosTurmas, setAnosTurmas] = useState({});
  const [anoEscolhido] = useAnoLetivo();
  const anoVisto = anoEscolhido ?? anoPadrao();
  // Cada turma pertence a um ano (campo anoLetivo); as antigas, sem o campo, sao de 2026.
  const anoDaTurma = (id) => Number(anosTurmas[id]) || 2026;
  // fixas + automáticas (as novas aparecem primeiro, como a Matemática já faz)
  const todasTurmas = [...turmasExtras, ...turmas];
  const turmasDoAno = todasTurmas.filter((t) => anoDaTurma(t.id) === anoVisto);
  const ultimasDoAno = ultimasAulas.filter(({ turma }) => anoDaTurma(turma.id) === anoVisto).slice(0, 6);

  // Aulas mais recentes de todas as turmas juntas, para sempre aparecer o que foi postado por último.
  useEffect(() => {
    let cancelado = false;
    getDoc(doc(db, 'chronos', 'dados_escola'))
      .then((snap) => {
        if (cancelado || !snap.exists()) return;
        const dados = snap.data() || {};
        const lista = [];
        const conhecidas = new Set(turmas.map((t) => t.id));
        const extras = Object.keys(dados)
          .filter((id) => !conhecidas.has(id) && dados[id] && typeof dados[id] === 'object' && Array.isArray(dados[id].modulos) && (dados[id].anoLetivo || dados[id].modulos.some((m) => (m.aulas || []).length > 0)))
          .map((id) => turmaAutomatica(id, dados[id]));
        if (extras.length) setTurmasExtras(extras);
        const mapa = {};
        Object.keys(dados).forEach((id) => { if (dados[id] && dados[id].anoLetivo) mapa[id] = dados[id].anoLetivo; });
        setAnosTurmas(mapa);
        // "1j" e "2l" sao espelhos automaticos de "1g" e "2h" (mesmo conteudo,
        // replicado ao salvar) — sem este filtro a mesma aula apareceria 2x aqui.
        [...extras, ...turmas].filter((turma) => turma.id !== '1j' && turma.id !== '2l').forEach((turma) => {
          (dados[turma.id]?.modulos || []).forEach((modulo) => {
            (modulo.aulas || []).forEach((aula) => {
              lista.push({ turma, aula, quando: quandoFoiCriada(aula) });
            });
          });
        });
        lista.sort((a, b) => b.quando - a.quando);
        setUltimasAulas(lista);
      })
      .catch(() => {});
    return () => { cancelado = true; };
  }, []);

  // Se houver algum aviso ativo, mostra um selo no cabecalho do Painel de Turmas
  // (o painel continua fechado por padrao; o aluno abre quando quiser).
  useEffect(() => {
    let cancelado = false;
    getDoc(doc(db, 'chronos', 'config'))
      .then((snap) => {
        if (cancelado || !snap.exists()) return;
        const data = snap.data();
        const avisosDb = data.avisos || data.aviso;
        if (!avisosDb) return;
        const ids = todasTurmas.map((t) => t.id);
        const ativo =
          ids.some((id) => avisosDb[id]?.ativo) ||
          !!avisosDb['global']?.ativo ||
          !!(avisosDb.ativo && (ids.includes(avisosDb.alvo) || avisosDb.alvo === 'global'));
        if (ativo) setAvisoAtivo(true);
      })
      .catch(() => {});
    return () => { cancelado = true; };
  }, []);

  useEffect(() => {
    const docRef = doc(db, 'chronos', 'mensagem_semana');
    const unsubscribe = onSnapshot(docRef, (snap) => {
      if (snap.exists() && snap.data().texto) {
        setMensagemSemana(snap.data().texto);
      } else {
        setMensagemSemana(frasesPsicologia[Math.floor(Math.random() * frasesPsicologia.length)]);
      }
    }, () => {
      setMensagemSemana(frasesPsicologia[0]);
    });
    return () => unsubscribe();
  }, []);

  // Efeito "máquina de escrever": digita a mensagem letra por letra.
  useEffect(() => {
    if (!mensagemSemana) return;
    setTextoDigitado('');
    let i = 0;
    const intervalo = setInterval(() => {
      i += 1;
      setTextoDigitado(mensagemSemana.slice(0, i));
      if (i >= mensagemSemana.length) clearInterval(intervalo);
    }, 35);
    return () => clearInterval(intervalo);
  }, [mensagemSemana]);

  const digitando = mensagemSemana ? textoDigitado.length < mensagemSemana.length : false;

  return (
    <div className="animate-fade-in pb-12">
      <div className="mb-10 relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-amber-50 to-stone-100 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 p-8 sm:p-12 shadow-xl border border-stone-200 dark:border-slate-800 transition-colors duration-500">
        <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-gradient-to-bl from-amber-400/20 via-orange-500/10 to-transparent dark:from-amber-500/10 dark:via-orange-500/5 dark:to-transparent rounded-full blur-3xl -translate-y-1/4 translate-x-1/4 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col items-start">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-amber-700 dark:text-amber-400 text-xs font-black uppercase tracking-widest mb-6 shadow-sm">
            <Award className="w-4 h-4 text-amber-500 dark:text-amber-400" /> Portal do Professor
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-stone-800 dark:text-slate-100 tracking-tight mb-2">Prof. Thiago Fernando</h2>
          <button
            type="button"
            onClick={() => setSobreAberto((v) => !v)}
            aria-expanded={sobreAberto}
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400 dark:text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
          >
            Conheça o professor
            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${sobreAberto ? 'rotate-180' : ''}`} />
          </button>
          {sobreAberto && (
            <div className="mt-4 max-w-xl space-y-4 animate-fade-in text-sm sm:text-base text-stone-600 dark:text-slate-300 leading-relaxed">
              <p>Sou o professor Thiago Fernando. Minha missão é mostrar que História e tecnologia caminham juntas.</p>
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">Formação</h4>
                <p>Licenciado em Matemática, licenciado em História, com pós-graduação em Metodologia da Educação. Hoje curso Engenharia da Computação.</p>
              </div>
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-1">Como trabalho</h4>
                <p>No Chronos Academy, você encontra os materiais das aulas: PDFs, vídeos do YouTube ligados ao conteúdo, ferramentas de prática. Estude no seu ritmo.</p>
              </div>
              <p className="italic font-medium text-stone-500 dark:text-slate-400">Aprender é um caminho. Estou nele com você.</p>
            </div>
          )}
          <div className="mt-6 sm:mt-8 min-h-[3rem] flex items-start gap-3">
            <Lightbulb className="w-6 h-6 text-amber-500 dark:text-amber-400 flex-shrink-0 mt-0.5 animate-pulse" />
            <p className="text-stone-600 dark:text-slate-300 text-sm sm:text-base font-medium italic leading-relaxed">
              "{textoDigitado}"
              {digitando && <span className="inline-block w-[2px] h-4 -mb-0.5 ml-0.5 bg-amber-500 dark:bg-amber-400 animate-pulse" />}
            </p>
          </div>
        </div>
      </div>

      {ultimasDoAno.length > 0 && (
        <section className="mb-10">
          <button
            type="button"
            onClick={() => setRecentesAberto((v) => !v)}
            aria-expanded={recentesAberto}
            className="w-full mb-4 px-2 flex items-center justify-between gap-4 text-left group"
          >
            <div className="flex items-center gap-3">
              <span className="shrink-0 w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/50 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              </span>
              <div>
                <h3 className="text-lg font-black text-stone-700 dark:text-slate-200">Aulas mais recentes</h3>
                <p className="text-xs text-stone-400 dark:text-slate-500 mt-0.5">As últimas aulas postadas, de todas as turmas.</p>
              </div>
            </div>
            <span className="shrink-0 w-10 h-10 rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 flex items-center justify-center text-stone-500 dark:text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:border-amber-400 dark:group-hover:border-amber-500/50 transition-colors">
              <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${recentesAberto ? 'rotate-180' : ''}`} />
            </span>
          </button>
          {recentesAberto && (
            <div className="animate-fade-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ultimasDoAno.map(({ turma, aula }) => (
                <Link
                  key={aula.id || `${turma.id}-${aula.titulo}`}
                  to={`/turma/${turma.id}${aula.id ? `?aula=${encodeURIComponent(aula.id)}` : ''}`}
                  className="group bg-white dark:bg-slate-900 rounded-2xl border border-stone-200 dark:border-slate-800 hover:shadow-xl hover:border-amber-400 dark:hover:border-amber-500/50 transition-all duration-300 p-5 flex flex-col"
                >
                  <span className={`self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-sm mb-3 ${turma.corBadge}`}>
                    {turma.serie} · {turma.disciplina}
                  </span>
                  <h4 className="text-sm font-black text-stone-800 dark:text-slate-100 leading-snug line-clamp-2 mb-4">{aula.titulo}</h4>
                  <div className="flex items-center pt-3 mt-auto border-t border-stone-100 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 group-hover:gap-3 transition-all">
                      Ver aula <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="mb-4 px-1"><SeletorAnoLetivo anos={[2026, ...Object.values(anosTurmas).map(Number)]} /></div>

      <Link to="/pei" className="mb-8 flex items-center justify-between gap-4 p-5 rounded-[2rem] bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-xl transition-all group">
        <div>
          <h3 className="text-xl font-black text-stone-800 dark:text-slate-100">Escola PEI</h3>
          <FraseRotativa />
        </div>
        <span className="shrink-0 w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-700 dark:text-amber-400"><School className="w-5 h-5" /></span>
      </Link>

      <button
        type="button"
        onClick={() => setPainelAberto((v) => !v)}
        aria-expanded={painelAberto}
        className="w-full mb-8 px-2 flex items-center justify-between gap-4 text-left group"
      >
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-2xl font-black text-stone-800 dark:text-slate-100">Painel de Turmas</h3>
            {avisoAtivo && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest">
                <Bell className="w-3 h-3 animate-pulse" /> Aviso
              </span>
            )}
          </div>
          <p className="text-sm text-stone-500 dark:text-slate-400 mt-1">Selecione sua disciplina para acessar materiais e vídeos.</p>
        </div>
        <span className="shrink-0 w-11 h-11 rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 flex items-center justify-center text-stone-500 dark:text-slate-400 group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:border-amber-400 dark:group-hover:border-amber-500/50 transition-colors">
          <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${painelAberto ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {painelAberto && (
        <div className="animate-fade-in space-y-10">
          {turmasDoAno.length === 0 && (
            <p className="text-sm font-semibold text-stone-400 dark:text-slate-500 px-2">Ano letivo {anoVisto}: ainda sem turmas.</p>
          )}
          {turmasDoAno.length > 0 && grupos.map((grupo) => (
            <section key={grupo.id}>
              <div className="flex items-center gap-3 mb-4 px-2">
                <span className="px-3 py-1 rounded-lg text-[11px] font-black tracking-widest bg-stone-800 text-white dark:bg-slate-100 dark:text-slate-900">{grupo.sigla}</span>
                <h4 className="text-lg font-black text-stone-700 dark:text-slate-200">{grupo.titulo}</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {turmasDoAno.filter((t) => t.grupo === grupo.id).map((turma) => {
          const Icon = turma.icone;
          return (
            /* ATENÇÃO AQUI: Retirei o overflow-hidden para o balão poder sair do card */
            <div key={turma.id} className="relative group bg-white dark:bg-slate-900 rounded-[2rem] border border-stone-200 dark:border-slate-800 hover:shadow-2xl hover:border-amber-400 dark:hover:border-amber-500/50 transition-all duration-300 flex flex-col h-full">
              
              <Link to={`/turma/${turma.id}`} className="flex-1 p-6 sm:p-8 flex flex-col justify-between z-10">
                <div>
                  <div className="flex items-start justify-between mb-5">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-sm ${turma.corBadge}`}>{turma.curso}</span>
                    <Icon className="w-6 h-6 text-stone-300 dark:text-slate-600 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors" />
                  </div>
                  <h3 className="text-2xl font-black text-stone-800 dark:text-slate-100 mb-2">{turma.serie}</h3>
                  <p className="text-base font-bold text-stone-500 dark:text-slate-400 mb-6">{turma.disciplina}</p>
                </div>
                
                <div className="flex items-center justify-between pt-5 mt-auto border-t border-stone-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-600 dark:text-amber-400 group-hover:gap-3 transition-all">
                    Entrar na sala <ArrowRight className="w-4 h-4" />
                  </div>
                  <div className="w-12 h-12"></div>
                </div>
              </Link>

              {/* POP-UP blindado com Z-index máximo */}
              <div className="absolute bottom-6 right-6 sm:bottom-8 sm:right-8 z-[9999] pointer-events-auto">
                <AnuncioPopup turmaId={turma.id} />
              </div>

            </div>
          );
        })}
              </div>
            </section>
          ))}
        </div>
      )}

      {!painelAberto && (
        <div className="relative h-56 sm:h-64 mt-2">
          <NomesFlutuantes />
        </div>
      )}
    </div>
  );
}
