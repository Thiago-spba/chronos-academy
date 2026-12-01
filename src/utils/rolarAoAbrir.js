// Quando o aluno abre uma seção (<details>), a tela rola sozinha para mostrar o que abriu.
// Se a seção for maior que a tela, mostra o começo dela. Funciona em todo o site, sem mexer em cada página.
export function ativarRolarAoAbrir() {
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement) || !d.open) return;
    setTimeout(() => {
      const r = d.getBoundingClientRect();
      const cabe = r.height <= window.innerHeight - 24;
      const foraDaTela = r.top < 0 || r.bottom > window.innerHeight;
      if (!foraDaTela) return;
      d.scrollIntoView({ behavior: 'smooth', block: cabe ? 'nearest' : 'start' });
    }, 80);
  }, true);
}
