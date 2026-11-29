import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';

// Botao "Voltar ao painel" que SO aparece para o professor logado (e-mail conferido) nas telas do aluno.
// Quem nao esta logado (os alunos) nunca ve nada: o componente nao desenha nada para eles.
export default function FaixaProfessor() {
  const [professor, setProfessor] = useState(false);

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
    <a href="/admin/painel" className="fixed bottom-4 left-4 z-[9998] inline-flex items-center gap-2 px-4 py-3 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-sm font-black shadow-xl">
      <ArrowLeft className="w-4 h-4" /> Voltar ao painel
    </a>
  );
}
