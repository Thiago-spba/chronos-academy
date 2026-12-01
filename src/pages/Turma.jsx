import { useState, useEffect, useRef } from 'react';
import CarregandoCoruja from '../components/CarregandoCoruja';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { Play, Calendar, Download, FileText, FileCheck2, Target, Rocket, AlignLeft, ChevronDown, ChevronUp, FolderOpen, X, ListPlus, ListMinus, Search, History, BookOpen, Presentation } from 'lucide-react';
import YouTube from 'react-youtube';

import { db } from '../firebase';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import { useAnoLetivo, anoPadrao } from '../utils/anoLetivo';
import SeletorAnoLetivo from '../components/SeletorAnoLetivo';
import { andamentoRecente, lerModulo, ordenarModulos, unirDuplicados, anoAtualDaTurma, buscarAulas, contarPorSemestre } from '../utils/bimestres';
import MaterialEstudo from '../components/MaterialEstudo';
import { acharAulaAnimada, linkAulaAnimada } from '../utils/aulasAnimadas';
import { docIdAnimada } from '../utils/aulaGerada';

// Guarda no aparelho, em segundo plano, as aulas animadas e os materiais desta turma,
// para abrirem mesmo sem internet. Cada aula e baixada uma unica vez por aparelho
// (quando o professor muda a aula, ela atualiza sozinha na proxima vez que o aluno abrir com internet).
const CHAVE_BAIXADOS = '@chronos_baixados';
function lerBaixados() {
  try { return new Set(JSON.parse(localStorage.getItem(CHAVE_BAIXADOS) || '[]')); } catch (_) { return new Set(); }
}
function guardarBaixados(set) {
  try { localStorage.setItem(CHAVE_BAIXADOS, JSON.stringify([...set].slice(-400))); } catch (_) { /* sem armazenamento: so nao lembra */ }
}
async function baixarParaOffline(dadosTurma) {
  if (!dadosTurma || typeof navigator === 'undefined' || !navigator.onLine) return;
  const baixados = lerBaixados();
  const fila = [];
  for (const mod of dadosTurma.modulos || []) {
    for (const aula of mod.aulas || []) {
      if (!aula || !aula.id) continue;
      if (aula.aulaGerada && !aula.aulaAnimada) fila.push(docIdAnimada(aula.id));
      if (aula.temMaterialEstudo) fila.push(`material_${aula.id}`);
    }
  }
  for (const docId of fila.filter((d) => !baixados.has(d)).slice(0, 40)) {
    try {
      await getDoc(doc(db, 'chronos', docId));
      baixados.add(docId);
    } catch (_) { break; /* sem sinal: tenta de novo outro dia */ }
  }
  guardarBaixados(baixados);
}

function VideoPlayer({ titulo, videoId, duracao }) {
  const [ativo, setAtivo] = useState(false);
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  
  const [thumbnailUrl, setThumbnailUrl] = useState(`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
  const [semImagem, setSemImagem] = useState(false);
  const [semInternet, setSemInternet] = useState(false);
  const storageKey = `@chronos_video_${videoId}`;

  const handlePlay = () => {
    // O video e do YouTube e nao pode ser guardado no aparelho: sem internet, avisa em vez de ficar travado.
    if (typeof navigator !== 'undefined' && !navigator.onLine) { setSemInternet(true); return; }
    setSemInternet(false);
    setAtivo(true);
    setTimeout(() => {
      videoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  };

  const onReady = (event) => {
    playerRef.current = event.target;
    const tempoSalvo = localStorage.getItem(storageKey);
    if (tempoSalvo) {
      event.target.seekTo(parseFloat(tempoSalvo));
    }
  };

  const onStateChange = (event) => {
    if (event.data === YouTube.PlayerState.PAUSED) {
      localStorage.setItem(storageKey, event.target.getCurrentTime());
    }
  };

  useEffect(() => {
    return () => {
      if (playerRef.current) {
        const currentTime = playerRef.current.getCurrentTime();
        if (currentTime > 0) {
          localStorage.setItem(storageKey, currentTime);
        }
      }
    };
  }, []);

  const opts = {
    height: '100%',
    width: '100%',
    playerVars: {
      autoplay: 1,
      rel: 0,
      modestbranding: 1,
      origin: window.location.origin,
    },
  };

  return (
    <div ref={videoRef} className="relative aspect-video w-full max-w-xl mx-auto bg-black rounded-xl overflow-hidden shadow-md group transition-all">
      {!ativo ? (
        <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-slate-800 to-slate-950">
          <img
            src={thumbnailUrl}
            alt={titulo}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500"
            loading="lazy"
            onLoad={(e) => {
              if (e.target.naturalWidth <= 120) {
                setThumbnailUrl(`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);
              }
            }}
            onError={() => {
              const hq = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
              if (thumbnailUrl === hq) setSemImagem(true); else setThumbnailUrl(hq);
            }}
            style={semImagem ? { display: 'none' } : undefined}
          />
          {semInternet && (
            <div className="absolute inset-x-3 top-3 z-10 rounded-lg bg-black/80 px-3 py-2 text-center text-xs font-bold text-white">
              Este vídeo precisa de internet. Quando o sinal voltar, toque para assistir.
            </div>
          )}
          <button onClick={handlePlay} aria-label={`Assistir: ${titulo}`} className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 text-amber-700" fill="currentColor" />
            </div>
          </button>
          <div className="absolute bottom-3 right-3 px-2 py-1 rounded bg-black/80 text-white text-xs font-bold">{duracao}</div>
        </div>
      ) : (
        <YouTube 
          videoId={videoId} 
          opts={opts} 
          onReady={onReady} 
          onStateChange={onStateChange}
          className="w-full h-full absolute inset-0"
        />
      )}
    </div>
  );
}

export default function Turma() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const aulaAlvoId = searchParams.get('aula');
  const aulaAlvoAplicada = useRef(false);
  const [bancoDados, setBancoDados] = useState(null);
  // A corujinha fica pelo menos 3 s na tela, de proposito (mude aqui o tempo, em milissegundos).
  const [corujaMinima, setCorujaMinima] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setCorujaMinima(true), 3000);
    return () => clearTimeout(t);
  }, []);
  const [anoEscolhido] = useAnoLetivo();
  
  const [aulaAtiva, setAulaAtiva] = useState(null);
  const [textosExpandidos, setTextosExpandidos] = useState({});
  
  const toggleTexto = (aulaId) => {
    setTextosExpandidos((prev) => ({ ...prev, [aulaId]: !prev[aulaId] }));
  };

  const [mostrarTodasAulas, setMostrarTodasAulas] = useState({});
  const [busca, setBusca] = useState('');
  
  const toggleMostrarAulas = (moduloId) => {
    setMostrarTodasAulas((prev) => ({ ...prev, [moduloId]: !prev[moduloId] }));
  };

  useEffect(() => {
    const docRef = doc(db, 'chronos', 'dados_escola');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setBancoDados(docSnap.data());
        
        setAulaAtiva((aulaAtual) => {
          if (!aulaAtual) return null;
          const dadosAtualizados = docSnap.data()[id];
          if (!dadosAtualizados) return null;
          
          for (const mod of dadosAtualizados.modulos) {
            const aulaAtualizada = mod.aulas.find((a) => a.id === aulaAtual.id);
            if (aulaAtualizada) return aulaAtualizada;
          }
          return null;
        });
      }
    }, (error) => {
      console.error("Erro na sincronização:", error);
    });

    return () => unsubscribe();
  }, [id]);

  const turmaParaBaixar = bancoDados ? bancoDados[id] : null;
  useEffect(() => {
    if (!turmaParaBaixar) return undefined;
    const t = setTimeout(() => { baixarParaOffline(turmaParaBaixar); }, 1500); // depois de a tela aparecer
    return () => clearTimeout(t);
  }, [id, !!turmaParaBaixar]);

  useEffect(() => {
    if (aulaAtiva) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [aulaAtiva]);

  const [materialEstudo, setMaterialEstudo] = useState({ aulaId: null, dados: null, carregando: false });
  const aulaComMaterialId = aulaAtiva && aulaAtiva.temMaterialEstudo ? aulaAtiva.id : null;
  useEffect(() => {
    if (!aulaComMaterialId) {
      setMaterialEstudo({ aulaId: null, dados: null, carregando: false });
      return;
    }
    setMaterialEstudo({ aulaId: aulaComMaterialId, dados: null, carregando: true });
    const unsubscribe = onSnapshot(
      doc(db, 'chronos', `material_${aulaComMaterialId}`),
      (snap) => setMaterialEstudo({ aulaId: aulaComMaterialId, dados: snap.exists() ? snap.data() : null, carregando: false }),
      (error) => {
        console.error('Erro ao carregar material de estudo:', error);
        setMaterialEstudo({ aulaId: aulaComMaterialId, dados: null, carregando: false });
      }
    );
    return () => unsubscribe();
  }, [aulaComMaterialId]);

  // Se o link veio de "Aulas mais recentes" (Home) com ?aula=..., abre essa aula
  // direto, sem o aluno precisar escolher o bimestre manualmente. So faz isso uma vez.
  useEffect(() => {
    if (!aulaAlvoId || aulaAlvoAplicada.current || !bancoDados) return;
    const dadosTurma = bancoDados[id];
    if (!dadosTurma) return;
    for (const mod of dadosTurma.modulos || []) {
      const encontrada = (mod.aulas || []).find((a) => a.id === aulaAlvoId);
      if (encontrada) {
        setAulaAtiva(encontrada);
        break;
      }
    }
    aulaAlvoAplicada.current = true;
  }, [aulaAlvoId, bancoDados, id]);

  const turma = bancoDados ? bancoDados[id] : null;

  const obterNumeroAula = (aula, index) => {
    if (aula.numeroAula) {
      const parteAntesDosDoisPontos = aula.numeroAula.split(':')[0]; 
      const apenasNumeros = parteAntesDosDoisPontos.replace(/\D/g, '');
      if (apenasNumeros) return apenasNumeros;
    }
    return aula.numero || index + 1; 
  };

  if (!bancoDados || !corujaMinima) return <CarregandoCoruja texto="Carregando conteúdos" />;
  if (!turma) return <div className="text-center py-20 text-stone-400 font-bold">Turma não encontrada.</div>;

  const temVideo = aulaAtiva ? (aulaAtiva.video || (aulaAtiva.videos && aulaAtiva.videos.length > 0)) : false;
  const temMaterial = aulaAtiva ? (aulaAtiva.pdf || (aulaAtiva.pdfs && aulaAtiva.pdfs.length > 0) || aulaAtiva.materialTexto || aulaAtiva.materialProntoPdf) : false;

  const modulosOrd = ordenarModulos(unirDuplicados(turma.modulos));
  const anoAtual = anoEscolhido ?? anoPadrao();
  const temAulas = (m) => (m.aulas || []).length > 0;
  const modulosPrincipais = modulosOrd.filter((m) => {
    const a = lerModulo(m).ano;
    return a === anoAtual || (a > anoAtual && temAulas(m));
  });
  const modulosHistorico = modulosOrd.filter((m) => lerModulo(m).ano < anoAtual && temAulas(m));
  const anosHistorico = [...new Set(modulosHistorico.map((m) => lerModulo(m).ano))].sort((a, b) => b - a);
  const porSemestre = contarPorSemestre(turma.modulos, anoAtual);
  const termoBusca = busca.trim();
  const buscando = termoBusca.length >= 2;
  const resultados = buscando ? buscarAulas(turma.modulos, termoBusca) : [];

  const renderModulo = (modulo) => {
          const aulasComIndiceOriginal = modulo.aulas.map((aula, idx) => ({ ...aula, originalIndex: idx }));
          const exibirTodas = mostrarTodasAulas[modulo.id];
          const aulasParaExibir = exibirTodas ? aulasComIndiceOriginal : aulasComIndiceOriginal.slice(-2);

          const totalAulasModulo = modulo.aulas.length;

          return (
            <details key={modulo.id} className={`group bg-white dark:bg-slate-900 border rounded-3xl shadow-sm overflow-hidden transition-colors ${andamentoRecente(modulo) ? 'border-amber-400 dark:border-amber-500/60 ring-1 ring-amber-400/30' : 'border-stone-200 dark:border-slate-800'}`}>
              <summary className="flex items-center justify-between p-5 cursor-pointer bg-stone-50/50 dark:bg-slate-800/30 hover:bg-stone-50 dark:hover:bg-slate-800/80 transition-colors list-none">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-stone-200 dark:bg-slate-950 rounded-lg text-stone-600 dark:text-slate-400 group-open:bg-amber-100 dark:group-open:bg-amber-900/40 group-open:text-amber-700 dark:group-open:text-amber-400 transition-colors"><FolderOpen className="w-5 h-5"/></div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-stone-800 dark:text-slate-100">{modulo.titulo}</h3>
                      {andamentoRecente(modulo) && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-[10px] font-black uppercase tracking-wider">Em andamento</span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-stone-400 dark:text-slate-500 mt-0.5">
                      {totalAulasModulo === 0 ? 'Nenhum conteúdo ainda' : `${totalAulasModulo} aula${totalAulasModulo > 1 ? 's' : ''} disponíve${totalAulasModulo > 1 ? 'is' : 'l'}`}
                    </p>
                  </div>
                </div>
                <ChevronDown className="w-5 h-5 text-stone-400 dark:text-slate-500 transition-transform group-open:rotate-180" />
              </summary>

              <div className="p-4 sm:p-8 border-t border-stone-100 dark:border-slate-800 bg-stone-50/20 dark:bg-slate-950/20">
                {modulo.aulas.length === 0 ? (
                  <p className="text-center text-sm text-stone-500 dark:text-slate-500 py-6">Nenhum conteúdo publicado neste bimestre ainda.</p>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {aulasParaExibir.map((aula) => (
                        <button 
                          key={aula.id} 
                          onClick={() => setAulaAtiva(aula)}
                          className="text-left flex items-center gap-4 p-4 bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-2xl hover:border-amber-500 dark:hover:border-amber-500 transition-all shadow-sm group"
                        >
                          <div className="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center bg-stone-100 dark:bg-slate-900 text-stone-600 dark:text-slate-400 font-black group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                            {obterNumeroAula(aula, aula.originalIndex)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-stone-800 dark:text-slate-100 text-sm line-clamp-2">{aula.titulo}</h4>
                            <div className="flex items-center gap-2 mt-1 text-stone-500 dark:text-slate-500 text-xs font-bold uppercase">
                              <Calendar className="w-3 h-3"/> {aula.data || aula.semana || 'Sem data'}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {modulo.aulas.length > 2 && (
                      <button 
                        onClick={() => toggleMostrarAulas(modulo.id)}
                        className="mt-4 mx-auto flex items-center gap-2 py-2 px-6 rounded-full border border-stone-200 dark:border-slate-700 text-sm font-bold text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        {exibirTodas ? (
                          <span className="flex items-center gap-2"><ListMinus className="w-4 h-4" /> Ocultar aulas anteriores</span>
                        ) : (
                          <span className="flex items-center gap-2"><ListPlus className="w-4 h-4" /> Ver todas as {modulo.aulas.length} aulas</span>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </details>
          );
  };

  return (
    <div className="animate-fade-in relative pb-12">
      <div className="mb-10 text-center sm:text-left">
        <h2 className="text-3xl font-black text-stone-800 dark:text-slate-100">{turma.nome}</h2>
        <p className="text-sm font-bold text-amber-600 dark:text-amber-500 uppercase tracking-widest">{turma.disciplina}</p>
        <div className="mt-3 flex justify-center sm:justify-start"><SeletorAnoLetivo padrao={anoAtual} anos={[2026, ...modulosOrd.filter(temAulas).map((m) => lerModulo(m).ano)]} /></div>
        {(porSemestre[1] + porSemestre[2]) > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2" aria-label={`Aulas dadas em ${anoAtual}`}>
            {[1, 2].map((sem) => (
              <span
                key={sem}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-stone-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.4)]"
              >
                {sem}º semestre
                <span className="text-amber-600 dark:text-amber-500 font-black">{porSemestre[sem]} {porSemestre[sem] === 1 ? 'aula' : 'aulas'}</span>
              </span>
            ))}
            <span className="text-[11px] font-semibold text-stone-400 dark:text-slate-600">{anoAtual}</span>
          </div>
        )}
      </div>

      <div className="mb-8 relative">
        <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar aula (assunto, palavra, bimestre ou ano)"
          aria-label="Buscar aula"
          className="w-full pl-11 pr-11 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-sm font-semibold text-stone-800 dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-colors"
        />
        {busca && (
          <button onClick={() => setBusca('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-stone-400 dark:text-slate-500 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors" title="Limpar busca" aria-label="Limpar busca">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {!buscando && modulosPrincipais.length > 1 && (
        <div className="mb-8 flex items-center gap-2 px-1">
          {modulosPrincipais.map((modulo) => (
            <div
              key={modulo.id}
              title={modulo.titulo}
              className={`flex-1 h-2 rounded-full transition-colors ${andamentoRecente(modulo) ? 'bg-amber-500' : 'bg-stone-200 dark:bg-slate-800'}`}
            />
          ))}
        </div>
      )}

      {buscando ? (
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-slate-500">
            {resultados.length === 0
              ? 'Nenhuma aula encontrada'
              : `${resultados.length} aula${resultados.length > 1 ? 's' : ''} encontrada${resultados.length > 1 ? 's' : ''}`}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resultados.slice(0, 40).map((r) => (
              <button
                key={r.aula.id}
                onClick={() => setAulaAtiva(r.aula)}
                className="text-left flex items-center gap-4 p-4 bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-2xl hover:border-amber-500 dark:hover:border-amber-500 transition-all shadow-sm group"
              >
                <div className="w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center bg-stone-100 dark:bg-slate-900 text-stone-600 dark:text-slate-400 font-black group-hover:bg-amber-100 dark:group-hover:bg-amber-900/40 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                  {obterNumeroAula(r.aula, r.indice)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-stone-800 dark:text-slate-100 text-sm line-clamp-2">{r.aula.titulo}</h4>
                  <div className="mt-1 text-amber-700 dark:text-amber-500 text-[11px] font-black uppercase tracking-wide">{r.modulo.titulo}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {modulosPrincipais.map(renderModulo)}
          </div>
          {modulosPrincipais.length === 0 && (
            <p className="text-sm font-semibold text-stone-400 dark:text-slate-500 px-2">Ano letivo {anoAtual}: ainda não há aulas. As dos anos anteriores estão no histórico abaixo.</p>
          )}

          {anosHistorico.length > 0 && (
            <details className="group mt-8 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
              <summary className="flex items-center justify-between p-5 cursor-pointer bg-stone-50/50 dark:bg-slate-800/30 hover:bg-stone-50 dark:hover:bg-slate-800/80 transition-colors list-none">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-stone-200 dark:bg-slate-950 rounded-lg text-stone-600 dark:text-slate-400"><History className="w-5 h-5" /></div>
                  <div>
                    <h3 className="text-lg font-bold text-stone-800 dark:text-slate-100">Histórico de aulas</h3>
                    <p className="text-xs font-semibold text-stone-400 dark:text-slate-500 mt-0.5">Anos anteriores: {anosHistorico.join(', ')}</p>
                  </div>
                </div>
                <ChevronDown className="w-5 h-5 text-stone-400 dark:text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              <div className="p-4 sm:p-6 border-t border-stone-100 dark:border-slate-800 space-y-6">
                {anosHistorico.map((ano) => (
                  <div key={ano}>
                    <h4 className="mb-3 text-xs font-black uppercase tracking-widest text-amber-700 dark:text-amber-500">{ano}</h4>
                    <div className="space-y-4">
                      {modulosHistorico.filter((m) => lerModulo(m).ano === ano).map(renderModulo)}
                    </div>
                  </div>
                ))}
              </div>
            </details>
          )}
        </>
      )}

      {aulaAtiva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-900/60 dark:bg-black/80 backdrop-blur-sm" onClick={() => setAulaAtiva(null)}>
          <div 
            className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl max-h-[90vh] bg-white dark:bg-slate-900 shadow-2xl rounded-3xl flex flex-col animate-fade-in overflow-hidden border border-stone-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()} 
          >
            <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-6 bg-white/95 dark:bg-slate-900/95 border-b border-stone-200 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-stone-500 dark:text-slate-400 text-xs font-bold uppercase bg-stone-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                  <Calendar className="w-3 h-3"/> {aulaAtiva.data || aulaAtiva.semana || 'Sem data'}
                </div>
              </div>
              <button onClick={() => setAulaAtiva(null)} className="p-2 bg-stone-100 dark:bg-slate-800 rounded-full hover:bg-stone-200 dark:hover:bg-slate-700 transition-colors" title="Fechar aula">
                <X className="w-5 h-5 text-stone-600 dark:text-slate-300" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-8">
              <h4 className="text-2xl sm:text-3xl lg:text-4xl font-black text-stone-800 dark:text-slate-100 mb-8">
                Aula {obterNumeroAula(aulaAtiva, 0)} - {aulaAtiva.titulo}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 items-start">
                <details name="info-aula" className="group bg-stone-50 dark:bg-slate-950 rounded-2xl border border-stone-100 dark:border-slate-800 overflow-hidden shadow-sm transition-colors">
                  <summary className="flex items-center justify-between p-5 cursor-pointer list-none hover:bg-stone-100/50 dark:hover:bg-slate-900/50 transition-colors">
                    <h5 className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-500 uppercase"><Target className="w-4 h-4" /> O que é isso?</h5>
                    <ChevronDown className="w-4 h-4 text-stone-400 dark:text-slate-500 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-5 pt-1 border-t border-stone-100 dark:border-slate-800 mt-2">
                    <p className="text-sm lg:text-base text-stone-600 dark:text-slate-400 leading-relaxed">{aulaAtiva.introducao}</p>
                  </div>
                </details>

                <details name="info-aula" className="group bg-stone-50 dark:bg-slate-950 rounded-2xl border border-stone-100 dark:border-slate-800 overflow-hidden shadow-sm transition-colors">
                  <summary className="flex items-center justify-between p-5 cursor-pointer list-none hover:bg-stone-100/50 dark:hover:bg-slate-900/50 transition-colors">
                    <h5 className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-500 uppercase"><Rocket className="w-4 h-4" /> Para que serve?</h5>
                    <ChevronDown className="w-4 h-4 text-stone-400 dark:text-slate-500 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-5 pt-1 border-t border-stone-100 dark:border-slate-800 mt-2">
                    <p className="text-sm lg:text-base text-stone-600 dark:text-slate-400 leading-relaxed">{aulaAtiva.utilidade}</p>
                  </div>
                </details>
              </div>

              {aulaAtiva.aulaGerada && !aulaAtiva.aulaAnimada && (
                <Link
                  to={`/aula-animada/${aulaAtiva.id}`}
                  className="mb-8 flex items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Presentation className="w-7 h-7 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100">Aula animada</p>
                      <p className="text-sm sm:text-base font-bold">Rever a aula passo a passo, no quadro</p>
                    </div>
                  </div>
                  <Play className="w-6 h-6 shrink-0" />
                </Link>
              )}

              {aulaAtiva.aulaAnimada && acharAulaAnimada(aulaAtiva.aulaAnimada) && (
                <a
                  href={linkAulaAnimada(aulaAtiva.aulaAnimada, obterNumeroAula(aulaAtiva, 0))}
                  className="mb-8 flex items-center justify-between gap-4 p-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Presentation className="w-7 h-7 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100">Aula animada</p>
                      <p className="text-sm sm:text-base font-bold">Rever a resolução passo a passo, no quadro</p>
                    </div>
                  </div>
                  <Play className="w-6 h-6 shrink-0" />
                </a>
              )}

              {aulaAtiva.temMaterialEstudo && (materialEstudo.carregando || materialEstudo.dados) && (
                <div className="mb-8 border-t border-stone-100 dark:border-slate-800 pt-8">
                  <h5 className="flex items-center gap-2 text-sm font-bold text-stone-800 dark:text-slate-200 mb-6 uppercase"><BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-500" /> Material de Estudo</h5>
                  {materialEstudo.carregando
                    ? <p className="text-sm text-stone-400 dark:text-slate-500 font-bold">Carregando material de estudo...</p>
                    : <MaterialEstudo material={materialEstudo.dados} disciplina={turma.disciplina} />}
                </div>
              )}

              {temVideo && (
                <div className="mb-8 border-t border-stone-100 dark:border-slate-800 pt-8">
                  <h5 className="text-sm font-bold text-stone-800 dark:text-slate-200 mb-6 uppercase">Vídeo(s)</h5>
                  <div className="space-y-6">
                    {aulaAtiva.video && !aulaAtiva.videos && (
                      <VideoPlayer key={aulaAtiva.video.videoId} titulo={aulaAtiva.titulo} videoId={aulaAtiva.video.videoId} duracao={aulaAtiva.video.duracao} />
                    )}
                    {aulaAtiva.videos && aulaAtiva.videos.map((vid, i) => (
                      <VideoPlayer key={vid.videoId} titulo={vid.titulo || `${aulaAtiva.titulo} - Parte ${i+1}`} videoId={vid.videoId} duracao={vid.duracao} />
                    ))}
                  </div>
                </div>
              )}

              {temMaterial && (
                <div className="flex flex-col gap-3 border-t border-stone-100 dark:border-slate-800 pt-8">
                  <h5 className="text-sm font-bold text-stone-800 dark:text-slate-200 mb-4 uppercase">Material de Apoio</h5>

                  {aulaAtiva.materialProntoPdf && (
                    <a href={aulaAtiva.materialProntoPdf.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-900/50 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileCheck2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Material simplificado (Prof. Thiago)</p>
                          <p className="text-sm font-bold text-stone-800 dark:text-slate-200 truncate">{aulaAtiva.materialProntoPdf.titulo}</p>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-stone-400 dark:text-slate-500 shrink-0" />
                    </a>
                  )}

                  {aulaAtiva.pdf && !aulaAtiva.pdfs && (
                    <a href={aulaAtiva.pdf.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 bg-stone-50 dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-red-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase tracking-widest text-stone-400 dark:text-slate-500">Material original (Seduc)</p>
                          <p className="text-sm font-bold text-stone-800 dark:text-slate-200 truncate">{aulaAtiva.pdf.titulo}</p>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-stone-400 dark:text-slate-500 shrink-0" />
                    </a>
                  )}

                  {aulaAtiva.pdfs && aulaAtiva.pdfs.map((doc, i) => (
                    <a key={i} href={doc.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 bg-stone-50 dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/50 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-red-500 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase tracking-widest text-stone-400 dark:text-slate-500">Material original (Seduc)</p>
                          <p className="text-sm font-bold text-stone-800 dark:text-slate-200 truncate">{doc.titulo}</p>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-stone-400 dark:text-slate-500 shrink-0" />
                    </a>
                  ))}

                  {aulaAtiva.materialTexto && (
                    <div className="bg-stone-50 dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 p-4 mt-2">
                      <button onClick={() => toggleTexto(aulaAtiva.id)} className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-2 text-stone-700 dark:text-slate-300 font-bold text-sm">
                          <AlignLeft className="w-4 h-4 text-amber-600 dark:text-amber-500" /> Resumo em Texto
                        </div>
                        {textosExpandidos[aulaAtiva.id] ? <ChevronUp className="w-4 h-4 text-stone-400 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-stone-400 dark:text-slate-500" />}
                      </button>
                      {textosExpandidos[aulaAtiva.id] && (
                        <div className="mt-4 pt-4 border-t border-stone-200 dark:border-slate-800 text-sm text-stone-600 dark:text-slate-400 whitespace-pre-line leading-relaxed">
                          {aulaAtiva.materialTexto}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}