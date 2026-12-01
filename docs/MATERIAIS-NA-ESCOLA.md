# Materiais que precisam abrir na escola

**Problema (dez/2026):** na rede da escola (Seduc) os materiais hospedados em `github.io` e `netlify.app`
deram erro/404, mesmo abrindo normal em casa. O Chronos (`vercel.app`) abriu.

**Regra para todo material novo, neste ano e nos próximos:** ele mora dentro do Chronos.

1. Pasta: `public/materiais/<nome-do-material>/` com `index.html` e tudo o que ele usar.
2. Sem dependência externa que possa ser bloqueada: nada de CDN para scripts/bibliotecas. Use arquivos locais.
   Tolerados: fonte do Google (cai na fonte padrão) e vídeo do YouTube (se bloquear, só o vídeo não toca).
3. No painel da PEI, cadastre o link como `/materiais/<nome-do-material>/`.
4. Se o material já estava cadastrado com link externo, acrescente uma linha em `src/utils/materiaisLocais.js`
   (endereço antigo -> `/materiais/...`) e ele passa a abrir a cópia local sem editar o banco.
5. O service worker (PWA) não pode interceptar `/materiais/` (já está em `navigateFallbackDenylist`
   no `vite.config.js`) e essas pastas não entram no pré-cache (`globIgnores`).
6. Teste: abrir `/materiais/<nome>/` direto e pelo Chronos (`/pei/ver?u=/materiais/<nome>/`).

## Já copiados
- Escola Esponja (culminância 2026): `/materiais/escola-esponja/`
- Aula 7º ano, Missão 14: `/materiais/missao-14-7ano/`
- Matemática do 3º ano: `/materiais/matematica-3ano/`
- Laboratório das Grandezas (8º ano): `/materiais/laboratorio-grandezas-8ano/`
- Casa Inteligente (1º ano): `/materiais/casa-inteligente-1ano/`
- Revisa Aí (aulas remotas, abas #1a #1b #7b #8a): `/materiais/revisa-ai/`

- Os 7 que estavam no Netlify (mat-thiago, mat-thiago-7ano, construtor-moacyr, direta-inversa-8ano,
  moda-e-media, acheox-mat, radar-moacir): `/materiais/<mesmo-nome>/`

## Ainda externos
Nenhum material cadastrado na página PEI. A cópia do Chronos é a oficial: edite só ela.
(Ao copiar de hospedagem externa, remova a faixa/comentário que o Netlify injeta no HTML.)
