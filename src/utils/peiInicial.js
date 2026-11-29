// Materiais iniciais da Escola PEI (aulas online de 04 a 12/11/2026).
// So valem enquanto o documento chronos/pei ainda nao existe; ao salvar pelo painel, passam a ficar no banco.
const L = (disciplina, titulo, descricao, url) => ({ disciplina, titulo, descricao, url, ano: 2026, ativo: true });

export const PEI_INICIAL = [
  L('O.E. Matemática', 'Proporcionalidade direta e inversa e regra de três', '3º ano: proporcionalidade direta e inversa e regra de três simples.', 'https://mat-thiago.netlify.app'),
  L('O.E. Matemática', 'Área e perímetro', '7º ano: área e perímetro, com tarefa e material online.', 'https://mat-thiago-7ano.netlify.app'),
  L('Matemática', 'Proporcionalidade direta e inversa', '8º ano: grandezas direta e inversamente proporcionais (Aula 14).', 'https://direta-inversa-8ano.netlify.app'),
  L('Robótica', 'Plano cartesiano no micro:bit', '1º ano: eixos X e Y e matriz de LEDs 5x5 do micro:bit.', 'https://radar-moacir.netlify.app'),
  L('Matemática', 'Gráficos, tabelas, moda e média', '8º ano: como ler gráficos e tabelas e calcular moda e média.', 'https://moda-e-media.netlify.app'),
  L('O.E. Matemática', 'Área em malha quadriculada', '6º ano: calcular área contando quadradinhos (Missões 11 e 12).', 'https://construtor-moacyr.netlify.app'),
  L('Educação Financeira', 'Porcentagem, desconto, juros simples e preço final', '7º ano: revisão e exercícios de porcentagem, desconto e juros simples.', 'https://thiago-spba.github.io/revisa-ai/#7b'),
  L('Robótica', 'Circuito elétrico e Lei de Ohm', '1º ano: corrente, tensão, resistência, resistor do LED e sensores.', 'https://thiago-spba.github.io/revisa-ai/#1a'),
  L('O.E. Matemática', 'Equação do 1º grau', '1º ano: revisão e exercícios de equação do 1º grau.', 'https://thiago-spba.github.io/revisa-ai/#1b'),
  L('O.E. Matemática', 'MMC e soma de frações', '8º ano: revisão e exercícios de MMC e soma de frações.', 'https://thiago-spba.github.io/revisa-ai/#8a'),
  L('O.E. Matemática', 'A matemática na vida e no trabalho', '3º ano: por que estudar matemática, com simuladores de parcelamento e juros e dicas de estudo.', 'https://thiago-spba.github.io/matematica-3ano/'),
  L('O.E. Matemática', 'Contas de compras e troco (Missão 14)', '7º ano: soma, multiplicação e troco em compras, em aula interativa.', 'https://thiago-spba.github.io/aula-7ano-missao-14/'),
  L('Matemática', 'Laboratório das Grandezas', '8º ano: grandezas direta e inversamente proporcionais e a constante k.', 'https://thiago-spba.github.io/laboratorio-grandezas-8ano/'),
  L('Robótica', 'Casa Inteligente: SE… ENTÃO… SENÃO', '1º ano: decisões no micro:bit com sensores de luz, temperatura e botão.', 'https://thiago-spba.github.io/casa-inteligente-1ano/'),
  L('Matemática', 'Regra de três composta', '8º ano: regra de três composta, diferenciando grandezas diretas e inversas.', 'https://acheox-mat.netlify.app/'),
].map((i, n) => ({ ...i, id: 'pei_ini_' + n, ordem: n }));

// Culminancias iniciais (documento chronos/culminancias). Valem so ate o primeiro salvamento pelo painel.
export const CULMINANCIAS_INICIAL = [
  {
    id: 'cul_esponja_2026',
    rotulo: 'Eletivas · Culminância 2026',
    titulo: 'Escola Esponja: o telhado que respira',
    descricao: 'Cidade Esponja e telhado verde, com 3D e visão 360°.',
    url: 'https://thiago-spba.github.io/escola-esponja/',
    imagem: '/escola-esponja-card.jpg',
    ano: 2026,
    ativo: true,
  },
];
