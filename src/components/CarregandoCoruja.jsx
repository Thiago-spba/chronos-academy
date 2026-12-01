// Tela de carregamento do Chronos: coruja com capelo (educacao). Leve, sem imagem externa, claro/escuro.
// O mesmo desenho aparece no index.html, antes do app carregar (conexao lenta).
export default function CarregandoCoruja({ texto = 'Carregando' }) {
  return (
    <div className="coruja-wrap" role="status" aria-live="polite">
      <style>{`.coruja-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:56px 16px;text-align:center;font-family:system-ui,sans-serif}
.coruja-corpo{animation:coruja-flutua 1.8s ease-in-out infinite;transform-origin:60px 100px}
.coruja-pisca{transform-box:fill-box;transform-origin:50% 0;animation:coruja-pisca 3.6s infinite;transform:scaleY(0)}
.coruja-pupila{animation:coruja-olha 3.6s ease-in-out infinite}
.coruja-texto{font-weight:800;font-size:14px;color:#a8a29e}
.coruja-pontos::after{content:"";animation:coruja-pontos 1.4s steps(4,end) infinite}
@keyframes coruja-flutua{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes coruja-pisca{0%,44%,52%,100%{transform:scaleY(0)}47%,49%{transform:scaleY(1)}}
@keyframes coruja-olha{0%,30%{transform:translateX(0)}40%,60%{transform:translateX(-3px)}70%,100%{transform:translateX(0)}}
@keyframes coruja-pontos{0%{content:""}25%{content:"."}50%{content:".."}75%,100%{content:"..."}}
@media (prefers-reduced-motion:reduce){.coruja-corpo,.coruja-pisca,.coruja-pupila,.coruja-pontos::after{animation:none}}`}</style>
      <div dangerouslySetInnerHTML={{ __html: `<svg class="coruja-svg" viewBox="0 0 120 130" width="96" height="104" role="img" aria-label="Coruja carregando">
  <g class="coruja-corpo">
    <polygon points="30,40 24,18 46,32" fill="#92400e"/><polygon points="90,40 96,18 74,32" fill="#92400e"/>
    <ellipse cx="60" cy="78" rx="38" ry="40" fill="#b45309"/>
    <ellipse cx="60" cy="88" rx="24" ry="28" fill="#fde68a"/>
    <path d="M44 82q4 4 8 0M60 82q4 4 8 0M52 94q4 4 8 0M68 94q4 4 8 0" stroke="#d97706" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M22 70q-10 22 8 44q4-22-8-44z" fill="#92400e"/><path d="M98 70q10 22-8 44q-4-22 8-44z" fill="#92400e"/>
    <circle cx="44" cy="58" r="15" fill="#fff"/><circle cx="76" cy="58" r="15" fill="#fff"/>
    <circle class="coruja-pupila" cx="46" cy="59" r="6.5" fill="#1f2937"/><circle class="coruja-pupila" cx="74" cy="59" r="6.5" fill="#1f2937"/>
    <circle cx="48" cy="56.5" r="2" fill="#fff"/><circle cx="76" cy="56.5" r="2" fill="#fff"/>
    <rect class="coruja-pisca" x="28" y="42" width="32" height="32" rx="16" fill="#b45309"/>
    <rect class="coruja-pisca" x="60" y="42" width="32" height="32" rx="16" fill="#b45309"/>
    <polygon points="54,66 66,66 60,78" fill="#e87c00"/>
    <polygon points="60,16 100,30 60,44 20,30" fill="#1f2937"/>
    <path d="M38 36v10q22 10 44 0V36" fill="#374151"/>
    <path d="M100 30v14" stroke="#e87c00" stroke-width="2.5"/><circle cx="100" cy="47" r="3.5" fill="#e87c00"/>
  </g>
</svg>` }} />
      <p className="coruja-texto">{texto}<span className="coruja-pontos" /></p>
    </div>
  );
}
