import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';

// Botao "Voltar ao painel" que SO aparece para o professor logado (e-mail conferido) nas telas do aluno.
// Quem nao esta logado (os alunos) nunca ve nada: o componente nao desenha nada para eles.
export default function FaixaProfessor() {
  const [professor, setProfessor] = useState(false);
  const [visivel, setVisivel] = useState(false);

  // O botao so aparece enquanto a tela esta rolando e some sozinho 2 s depois que ela para.
  useEffect(() => {
    if (!professor) return;
    let t;
    const aoRolar = () => {
      setVisivel(true);
      clearTimeout(t);
      t = setTimeout(() => setVisivel(false), 2000);
    };
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => { window.removeEventListener('scroll', aoRolar); clearTimeout(t); };
  }, [professor]);

  useEffect(() => {
    let cancelar = () => {};
    let vivo = true;
    (async () => {
      try {
        const [{ auth }, { onAuthStateChanged }] = await Promise.all([import('../firebaseProfessor'), import('firebase/auth')]);
        if (!vivo) return;
        cancelar = onAuthStateChanged(auth, (u) => setProfessor(!!u && u.email === 'thiago.rpba@gmail.com'));
      } catch (_) { /* sem login: nao mostra nada */ }
    })();
    return () => { vivo = false; cancelar(); };
  }, []);

  if (!professor) return null;
  return (
    <a
      href="/admin/painel"
      title="Voltar ao painel"
      aria-label="Voltar ao painel"
      className={`fixed bottom-4 right-4 z-[9998] flex items-center justify-center w-11 h-11 rounded-full bg-amber-600 hover:bg-amber-700 text-white shadow-xl transition-all duration-300 ${visivel ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'}`}
    >
      <ArrowLeft className="w-5 h-5" />
    </a>
  );
}
