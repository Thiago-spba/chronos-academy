// MATERIAIS DENTRO DO CHRONOS (regra do projeto — leia antes de criar um material novo)
//
// A rede da escola (Seduc) pode BLOQUEAR sites externos como github.io e netlify.app.
// O Chronos (vercel.app) abre, mas o material em outro endereco fica vazio ou da "404".
// Por isso todo material novo (este ano e nos proximos) deve morar AQUI, no mesmo endereco do Chronos:
//   1. Coloque os arquivos em  public/materiais/<nome-do-material>/  (index.html + o que ele usar).
//   2. Nao dependa de CDN/biblioteca externa (use arquivos locais). Fonte do Google e video do
//      YouTube sao tolerados (se bloquear, cai na fonte padrao / o video nao toca, o resto funciona).
//   3. Cadastre o link no painel como  /materiais/<nome-do-material>/  (ou o endereco antigo + uma linha abaixo).
//   4. Teste abrindo  /materiais/<nome>/  e tambem pelo Chronos (/pei/ver).
// Mais detalhes: docs/MATERIAIS-NA-ESCOLA.md

// Endereco antigo (externo) -> copia dentro do Chronos. Materiais ja cadastrados com o link antigo
// passam a abrir a copia local sem precisar editar nada no banco.
const LOCAIS = {
  'https://thiago-spba.github.io/escola-esponja': '/materiais/escola-esponja/',
  'https://thiago-spba.github.io/aula-7ano-missao-14': '/materiais/missao-14-7ano/',
  'https://thiago-spba.github.io/matematica-3ano': '/materiais/matematica-3ano/',
  'https://thiago-spba.github.io/laboratorio-grandezas-8ano': '/materiais/laboratorio-grandezas-8ano/',
  'https://thiago-spba.github.io/casa-inteligente-1ano': '/materiais/casa-inteligente-1ano/',
  'https://thiago-spba.github.io/revisa-ai': '/materiais/revisa-ai/',
  'https://mat-thiago.netlify.app': '/materiais/mat-thiago/',
  'https://mat-thiago-7ano.netlify.app': '/materiais/mat-thiago-7ano/',
  'https://construtor-moacyr.netlify.app': '/materiais/construtor-moacyr/',
  'https://direta-inversa-8ano.netlify.app': '/materiais/direta-inversa-8ano/',
  'https://moda-e-media.netlify.app': '/materiais/moda-e-media/',
  'https://acheox-mat.netlify.app': '/materiais/acheox-mat/',
  'https://radar-moacir.netlify.app': '/materiais/radar-moacir/',
};

const limpar = (u) => String(u || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '').toLowerCase();

// Devolve o endereco local se houver copia; senao, o proprio endereco. Mantem o #ancora, se tiver.
export function urlDoMaterial(url) {
  const local = LOCAIS[limpar(url)];
  if (!local) return url;
  const ancora = String(url).includes('#') ? '#' + String(url).split('#')[1] : '';
  return local + ancora;
}
