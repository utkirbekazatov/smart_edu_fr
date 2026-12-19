// Dark / Light / Midnight / Musiqa / Paper mavzulari — bitta "token" tizimi.
// Har mavzu faqat ~20 ta o'zgaruvchi; sahifa elementlari shu o'zgaruvchilarni ishlatadi.
// Kiber mavzu bu faylga bog'liq emas (adminTheme.js ichida alohida).
const P = '.shell.shell.neo:not(.cyber)';

export const THEMES_CSS = `
/* ---------- Tokenlar ---------- */
.th-dark{--t-bg:#0b0d11;--t-glow:rgba(110,130,255,.13);--t-side:#10131a;--t-surf:#151921;--t-surf2:#1b202a;--t-hover:#222937;--t-line:rgba(255,255,255,.07);--t-line2:rgba(255,255,255,.13);--t-text:#f2f4f8;--t-text2:#98a2b3;--t-text3:#6b7586;--t-accent:#7c93ff;--t-ink:#0b1020;--t-good:#4ade80;--t-warn:#fbbf24;--t-bad:#f87171;--t-shadow:0 1px 0 rgba(255,255,255,.045) inset,0 12px 32px rgba(0,0,0,.38);--t-blur:0px}
.th-light{--t-bg:#f3f1ec;--t-glow:rgba(99,102,241,.09);--t-side:#fbfaf7;--t-surf:#ffffff;--t-surf2:#f6f5f1;--t-hover:#eeece5;--t-line:rgba(28,25,23,.08);--t-line2:rgba(28,25,23,.15);--t-text:#15171c;--t-text2:#5b6270;--t-text3:#8b919d;--t-accent:#4f46e5;--t-ink:#ffffff;--t-good:#15803d;--t-warn:#b45309;--t-bad:#dc2626;--t-shadow:0 1px 2px rgba(28,25,23,.05),0 10px 28px rgba(28,25,23,.07);--t-blur:0px}
.th-doska{--t-bg:#1b3329;--t-glow:rgba(242,232,160,.05);--t-side:#162a21;--t-surf:#22403a;--t-surf2:#2a4a43;--t-hover:#32564d;--t-line:rgba(242,232,160,.14);--t-line2:rgba(242,232,160,.26);--t-text:#f4f1de;--t-text2:#c4cfb4;--t-text3:#93a592;--t-accent:#f2e8a0;--t-ink:#1b3329;--t-good:#9be3a8;--t-warn:#ffd479;--t-bad:#ff9d8f;--t-shadow:none;--t-blur:0px}
.th-custom{--t-bg:#1c2a3a;--t-glow:transparent;--t-side:#16212e;--t-surf:#243446;--t-surf2:#2b3d51;--t-hover:#33475d;--t-line:rgba(255,255,255,.09);--t-line2:rgba(255,255,255,.17);--t-text:#f1f4f9;--t-text2:#a9b3c4;--t-text3:#78839a;--t-accent:#ff8a3d;--t-ink:#10131a;--t-good:#4ade80;--t-warn:#fbbf24;--t-bad:#fb7185;--t-shadow:none;--t-blur:0px}
.th-midnight{--t-bg:#000000;--t-glow:rgba(245,165,36,.07);--t-side:#050506;--t-surf:#0b0b0e;--t-surf2:#121216;--t-hover:#1a1a20;--t-line:rgba(255,255,255,.08);--t-line2:rgba(255,255,255,.15);--t-text:#fafafa;--t-text2:#a1a1aa;--t-text3:#71717a;--t-accent:#f5a524;--t-ink:#1b1100;--t-good:#4ade80;--t-warn:#fbbf24;--t-bad:#fb7185;--t-shadow:0 0 0 1px rgba(255,255,255,.02) inset;--t-blur:0px}
.th-music{--t-bg:#0d0618;--t-glow:rgba(255,79,216,.14);--t-side:rgba(16,6,30,.78);--t-surf:rgba(30,12,52,.62);--t-surf2:rgba(44,18,74,.6);--t-hover:rgba(64,26,104,.66);--t-line:rgba(255,150,240,.14);--t-line2:rgba(255,150,240,.26);--t-text:#f8ecff;--t-text2:#c4a6e0;--t-text3:#8f72ad;--t-accent:#ff4fd8;--t-ink:#2a0422;--t-good:#5ef0c4;--t-warn:#ffd35e;--t-bad:#ff7a9c;--t-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 14px 40px rgba(20,0,40,.5);--t-blur:16px}
.th-daftar{--t-bg:#f7f4ea;--t-glow:transparent;--t-side:#fffdf6;--t-surf:#fffef8;--t-surf2:#f6f2e3;--t-hover:#efe8d0;--t-line:rgba(47,84,214,.15);--t-line2:rgba(47,84,214,.28);--t-text:#1e2540;--t-text2:#4b5578;--t-text3:#7b84a3;--t-accent:#2f54d6;--t-ink:#ffffff;--t-good:#1f8a4c;--t-warn:#b7791f;--t-bad:#d6403f;--t-shadow:3px 3px 0 rgba(47,84,214,.13);--t-blur:0px}
.th-cyber{--t-bg:#020821;--t-glow:rgba(30,64,175,.3);--t-side:#030a26;--t-surf:#08164f;--t-surf2:#0b1d66;--t-hover:#102a80;--t-line:rgba(34,229,255,.22);--t-line2:rgba(34,229,255,.4);--t-text:#f1f5f9;--t-text2:#7dd3fc;--t-text3:#38bdf8;--t-accent:#22e5ff;--t-ink:#02101f}

body:has(.th-dark){background-color:#050608 !important}
body:has(.th-light){background-color:#dedbd3 !important}
body:has(.th-doska){background-color:#142619 !important}
body:has(.th-midnight){background-color:#000 !important}
body:has(.th-music){background-color:#080212 !important}
body:has(.th-daftar){background-color:#efe9d6 !important}

/* ---------- Umumiy qo'llanish ---------- */
${P}{
  background:radial-gradient(ellipse 70% 45% at 50% -8%,var(--t-glow),transparent 70%),var(--t-bg) !important;
  color:var(--t-text);border-color:var(--t-line2);box-shadow:0 30px 80px rgba(0,0,0,.35);
  --navy:var(--t-text);--ink:var(--t-text);--muted:var(--t-text2);--line:var(--t-line);--grid:var(--t-line);--axis:var(--t-text2);
  --dot:var(--t-surf);--strong:var(--t-text);--accent:var(--t-accent);--blue:var(--t-accent);
  font-family:'Inter',system-ui,sans-serif
}
${P} *{scrollbar-width:thin;scrollbar-color:var(--t-line2) transparent}
${P} .sidebar,${P} .topbar,${P} .card,${P} .btn,${P} .search,${P} .sw,${P} .sidebar nav button,${P} input,${P} select,${P} .opt,${P} .seg,${P} .tabs{
  transition:background-color .35s,border-color .35s,color .35s,box-shadow .25s,transform .2s
}
${P} .sidebar{background:var(--t-side) !important;border-color:var(--t-line) !important;backdrop-filter:blur(var(--t-blur));-webkit-backdrop-filter:blur(var(--t-blur))}
${P} .topbar{background:color-mix(in srgb,var(--t-side) 88%,transparent) !important;border-color:var(--t-line) !important;backdrop-filter:blur(var(--t-blur))}
${P} .card{background:var(--t-surf) !important;border:1px solid var(--t-line) !important;box-shadow:var(--t-shadow);border-radius:18px;backdrop-filter:blur(var(--t-blur));-webkit-backdrop-filter:blur(var(--t-blur))}
${P} .stat.clickable:hover,${P} .card.clickable:hover,${P} .quick button:hover{border-color:var(--t-line2) !important;transform:translateY(-2px);box-shadow:var(--t-shadow),0 14px 30px rgba(0,0,0,.14)}
${P} .modal-bg{background:rgba(0,0,0,.5);backdrop-filter:blur(8px)}
${P} .modal,${P} .acct-menu,${P} .search-pop,${P} .co-pop{background:var(--t-surf) !important;border:1px solid var(--t-line2);box-shadow:0 28px 70px rgba(0,0,0,.4);backdrop-filter:none;color:var(--t-text)}
.th-music.shell .modal,.th-music.shell .acct-menu,.th-music.shell .search-pop,.th-music.shell .co-pop{background:#1a0a30 !important}
.th-music.shell .page-head h1,.th-music.shell .card-head h3,.th-music.shell .brand b,.th-music.shell .stat b{font-family:'Syne','Plus Jakarta Sans',sans-serif;font-weight:800;letter-spacing:-.01em}
.th-music.shell .card:hover{box-shadow:0 0 0 1px rgba(255,79,216,.35),0 0 28px rgba(255,79,216,.18)}
.th-music.shell .brand-logo{animation:muBeat 1s ease-in-out infinite}

/* Matn */
${P} .page-head h1,${P} .card-head h3,${P} .stat-value,${P} b,${P} td,${P} dd,${P} .sp-item,${P} .am-head b,${P} .brand b,${P} .acct b,${P} .profile b,${P} .opt b,${P} .sched time,${P} .co-stats b,${P} .mini-stats b{color:var(--t-text)}
${P} .page-head h1,${P} .card-head h3{letter-spacing:-.02em}
${P} .page-head p,${P} .stat-label,${P} th,${P} .muted,${P} small,${P} .hint,${P} .mono-sub,${P} .brand span,${P} .legend,${P} .sched div span,${P} .mon span,${P} .activity span,${P} .kv dt,${P} .opt span,${P} .pn small,${P} label,${P} .am-label,${P} .co-stats span,${P} .mini-stats span:not(.ms-ico),${P} .acct span:not(.avatar),${P} .profile span:not(.co-logo),${P} .am-head span:not(.avatar){color:var(--t-text2)}
${P} th{color:var(--t-text3);font-size:11px;letter-spacing:.07em;text-transform:uppercase;font-weight:600}
${P} .stat-value,${P} .mini-stats b,${P} td,${P} .mon b,${P} .co-stats b,${P} .sched time{font-variant-numeric:tabular-nums}
${P} .hint.bad{color:var(--t-bad)}

/* Yon panel */
${P} .sidebar nav button{color:var(--t-text2);background:transparent;border:1px solid transparent;box-shadow:none}
${P} .sidebar nav button:hover{background:var(--t-hover);color:var(--t-text)}
${P} .sidebar nav button.active{background:color-mix(in srgb,var(--t-accent) 14%,transparent) !important;border-color:color-mix(in srgb,var(--t-accent) 38%,transparent) !important;color:var(--t-text) !important;box-shadow:none}
${P} .sidebar nav button.active svg,${P} .link,${P} .mon svg,${P} .card-head h3 svg,${P} .co-stats svg,${P} .date-pill svg{color:var(--t-accent)}
${P} .nav-count{background:var(--t-surf2);color:var(--t-text2);border:1px solid var(--t-line)}
${P} .brand-logo,${P} .co-logo{background:linear-gradient(135deg,var(--t-accent),color-mix(in srgb,var(--t-accent) 55%,#8b5cf6));color:var(--t-ink);border:none}

/* Kichik elementlar */
${P} .search,${P} .date-pill,${P} .sys-pill,${P} .theme-btn,${P} .profile,${P} .acct,${P} .tabs,${P} .seg,${P} .icon-btn,${P} .chip,${P} .kv div,${P} .sched li,${P} .mon div,${P} .activity li,${P} .quick button,${P} .opt,${P} .co-stats div,${P} .btn.ghost,${P} .stat{
  background:var(--t-surf2);border:1px solid var(--t-line);color:var(--t-text);box-shadow:none
}
${P} .stat{background:var(--t-surf) !important;box-shadow:var(--t-shadow)}
${P} .search input,${P} .search input::placeholder{color:var(--t-text)}
${P} .search input::placeholder{color:var(--t-text3)}
${P} .sched li:hover,${P} .activity li:hover,${P} .icon-btn:hover,${P} .btn.ghost:hover,${P} .opt:hover{background:var(--t-hover);border-color:var(--t-line2)}
${P} tbody tr:hover td{background:color-mix(in srgb,var(--t-hover) 55%,transparent)}
${P} td,${P} th,${P} .filter-bar{border-color:var(--t-line)}
${P} .sys-pill i{background:var(--t-good);box-shadow:0 0 0 3px color-mix(in srgb,var(--t-good) 25%,transparent)}
${P} .avatar{background:color-mix(in srgb,var(--t-accent) 16%,transparent);color:var(--t-accent);border:1px solid color-mix(in srgb,var(--t-accent) 30%,transparent)}
${P} .tabs button,${P} .seg button{color:var(--t-text2);background:transparent}
${P} .tabs button.on,${P} .seg button.on{background:color-mix(in srgb,var(--t-accent) 18%,transparent);color:var(--t-accent)}
${P} .count-chip,${P} .rank em{background:color-mix(in srgb,var(--t-accent) 14%,transparent);border:1px solid color-mix(in srgb,var(--t-accent) 30%,transparent);color:var(--t-accent)}
${P} .linkish{color:var(--t-accent)}
${P} .ms-ico{background:color-mix(in srgb,var(--t-accent) 14%,transparent);color:var(--t-accent)}
${P} .ms-ico.g{background:color-mix(in srgb,var(--t-good) 14%,transparent);color:var(--t-good)}
${P} .ms-ico.y{background:color-mix(in srgb,var(--t-warn) 14%,transparent);color:var(--t-warn)}
${P} .st{border:1px solid}
${P} .st.done{color:var(--t-good);background:color-mix(in srgb,var(--t-good) 13%,transparent);border-color:color-mix(in srgb,var(--t-good) 32%,transparent)}
${P} .st.live{color:var(--t-accent);background:color-mix(in srgb,var(--t-accent) 14%,transparent);border-color:color-mix(in srgb,var(--t-accent) 34%,transparent)}
${P} .st.soon{color:var(--t-warn);background:color-mix(in srgb,var(--t-warn) 14%,transparent);border-color:color-mix(in srgb,var(--t-warn) 32%,transparent)}
${P} .st.later{color:var(--t-text2);background:var(--t-surf2);border-color:var(--t-line)}
${P} .mon b.good,${P} .kv dd.good{color:var(--t-good)}${P} .mon b.bad,${P} .kv dd.bad{color:var(--t-bad)}
${P} .meter i{background:var(--t-line2)}
${P} .am-sep{background:var(--t-line)}
${P} .acct-menu button,${P} .acct-menu .am-themes button{color:var(--t-text)}
${P} .acct-menu button:hover{background:var(--t-hover)}
${P} .acct-menu .out{color:var(--t-bad)}
${P} kbd{background:var(--t-surf2);border-color:var(--t-line2);color:var(--t-text)}
${P} .toast{background:var(--t-text);color:var(--t-bg)}
${P} .search-pop .sp-item:hover{background:var(--t-hover)}

/* Tugmalar va maydonlar */
${P} .btn.primary{background:linear-gradient(180deg,color-mix(in srgb,var(--t-accent) 88%,#fff),var(--t-accent)) !important;color:var(--t-ink) !important;border:none;font-weight:600;box-shadow:0 8px 20px color-mix(in srgb,var(--t-accent) 32%,transparent),0 1px 0 rgba(255,255,255,.25) inset}
${P} .btn.primary:hover{filter:brightness(1.07)}
${P} .btn:active,${P} .quick button:active{transform:scale(.98)}
${P} .btn.danger,${P} .icon-btn.danger:hover{color:var(--t-bad)}
${P} .form input,${P} .form select,${P} .opt-sel select,${P} .co-names input,${P} .co-fields input,${P} .pw-field input{background:var(--t-bg);border:1px solid var(--t-line2);color:var(--t-text);border-radius:12px}
${P} input::placeholder{color:var(--t-text3)}
${P} input:focus,${P} select:focus{outline:none;border-color:var(--t-accent) !important;box-shadow:0 0 0 3px color-mix(in srgb,var(--t-accent) 22%,transparent)}
${P} :focus-visible{outline:2px solid color-mix(in srgb,var(--t-accent) 70%,transparent);outline-offset:2px}
${P} .sw{background:var(--t-line2)}${P} .sw:checked{background:var(--t-accent)}
${P} .sw::after{box-shadow:0 1px 3px rgba(0,0,0,.35)}

/* Musiqa fon: equalizer + bas urishi */
.mu-bg{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.mu-pulse{position:absolute;left:50%;bottom:-30vh;width:90vw;height:90vw;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,79,216,.28),rgba(124,58,237,.14) 40%,transparent 68%);animation:muPulse 1s ease-in-out infinite}
.mu-eq{position:absolute;left:0;right:0;bottom:0;height:46vh;display:flex;align-items:flex-end;gap:5px;padding:0 10px;opacity:.5;-webkit-mask-image:linear-gradient(to top,#000 20%,transparent);mask-image:linear-gradient(to top,#000 20%,transparent)}
.mu-eq b{flex:1;height:var(--h);border-radius:6px 6px 0 0;background:linear-gradient(to top,#ff4fd8,#8b5cf6 60%,#22d3ee);transform-origin:bottom;animation:muBar var(--s) ease-in-out var(--d) infinite alternate}
.mu-clef{position:absolute;right:5vw;top:13vh;height:68vh;width:auto;opacity:.6;filter:drop-shadow(0 0 16px rgba(255,79,216,.6));animation:muFloat 9s ease-in-out infinite alternate}
.mu-phones{position:absolute;left:30vw;bottom:7vh;width:min(24vw,360px);opacity:.42;transform:rotate(-8deg);filter:drop-shadow(0 0 18px rgba(139,92,246,.7));animation:muThump 1s ease-in-out infinite}
.mu-orb{position:absolute;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,255,255,0) 70%);animation:muTw 3.6s ease-in-out infinite}
.mu-orb.o1{width:70px;height:70px;left:34vw;top:30vh}.mu-orb.o2{width:44px;height:44px;right:24vw;top:58vh;animation-delay:-1.4s}.mu-orb.o3{width:90px;height:90px;right:9vw;bottom:12vh;background:radial-gradient(circle,#ffe27a,rgba(255,200,60,0) 70%);animation-delay:-2.2s}
.mu-note{position:absolute;bottom:-40px;height:auto;opacity:0;filter:drop-shadow(0 0 8px currentColor);animation:muRise 16s linear infinite}
@keyframes muRise{0%{transform:translateY(0) rotate(-10deg);opacity:0}12%{opacity:.8}85%{opacity:.7}100%{transform:translateY(-105vh) rotate(14deg);opacity:0}}
@keyframes muFloat{0%{transform:translateY(0) rotate(-2deg)}100%{transform:translateY(-14px) rotate(2deg)}}
@keyframes muThump{0%,100%{transform:rotate(-8deg) scale(1)}50%{transform:rotate(-8deg) scale(1.05)}}
@keyframes muTw{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:.95;transform:scale(1.15)}}
@keyframes muBar{0%{transform:scaleY(.12)}100%{transform:scaleY(1)}}
@keyframes muPulse{0%,100%{transform:translateX(-50%) scale(1);opacity:.75}50%{transform:translateX(-50%) scale(1.07);opacity:1}}
@keyframes muBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.1);box-shadow:0 0 18px rgba(255,79,216,.6)}}
.neo.calm .mu-eq b,.neo.calm .mu-pulse,.neo.calm .brand-logo,.neo.calm .mu-clef,.neo.calm .mu-phones,.neo.calm .mu-orb{animation:none !important}.neo.calm .mu-note{display:none}
@media (max-width:700px){.mu-eq b:nth-child(2n){display:none}.mu-clef{opacity:.3;right:-8vw}.mu-phones{display:none}}

/* Zichlik */
.neo.compact td,.neo.compact th{padding-top:8px !important;padding-bottom:8px !important}
.neo.compact .sched li,.neo.compact .activity li,.neo.compact .opt{padding-top:8px;padding-bottom:8px}
.neo.compact .card{padding-top:14px;padding-bottom:14px}

/* Mavzu almashish animatsiyasi (doira bo'lib yoyiladi) */
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
::view-transition-old(root){z-index:1}::view-transition-new(root){z-index:2}

/* ---------- Mavzu galereyasi ---------- */
.tgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px}
.tcard{display:grid;gap:9px;text-align:left;background:transparent;border:2px solid var(--t-line);border-radius:16px;padding:8px 8px 11px;cursor:pointer;font:inherit;color:var(--t-text);transition:border-color .2s,transform .2s,box-shadow .2s}
.tcard:hover{border-color:var(--t-line2);transform:translateY(-2px)}
.tcard.on{border-color:var(--t-accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--t-accent) 20%,transparent)}
.tcard .tmeta{display:grid;gap:2px;padding:0 4px;position:relative}
.tcard .tmeta b{font-size:13.5px;display:flex;align-items:center;gap:6px}
.tcard .tmeta span{font-size:11.5px;color:var(--t-text2)}
.tcard .tick{position:absolute;right:4px;top:2px;width:20px;height:20px;border-radius:50%;background:var(--t-accent);color:var(--t-ink);display:grid;place-items:center}
.tp{height:96px;border-radius:10px;overflow:hidden;display:grid;grid-template-columns:27% 1fr;background:var(--t-bg);border:1px solid var(--t-line);position:relative}
.tp .s{background:var(--t-side);border-right:1px solid var(--t-line);padding:9px 6px;display:grid;gap:5px;align-content:start}
.tp .s u{display:block;height:5px;border-radius:3px;background:var(--t-line2)}.tp .s u:first-child{background:var(--t-accent)}
.tp .m{padding:9px;display:grid;gap:6px;grid-template-rows:auto 1fr;min-width:0}
.tp .r{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}
.tp .r i{height:17px;border-radius:5px;background:var(--t-surf);border:1px solid var(--t-line)}
.tp .c{background:var(--t-surf);border:1px solid var(--t-line);border-radius:6px;overflow:hidden}
.tp .c svg{width:100%;height:100%;display:block}
.tp.th-auto{background:linear-gradient(115deg,#0b0d11 50%,#f3f1ec 50%)}
.tp.th-auto .s,.tp.th-auto .m{visibility:hidden}
.tp.th-auto::after{content:'';position:absolute;inset:0;display:grid;place-items:center}
.th-auto .au-dot{position:absolute;inset:0;display:grid;place-items:center;color:#fff;mix-blend-mode:difference}
.accent-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.swatch{width:34px;height:34px;border-radius:50%;border:2px solid var(--t-line2);cursor:pointer;display:grid;place-items:center;padding:0;transition:transform .15s,box-shadow .15s;color:#fff}
.swatch:hover{transform:scale(1.1)}
.swatch.on{box-shadow:0 0 0 3px var(--t-surf),0 0 0 5px var(--t-accent)}
.swatch.theme{background:conic-gradient(#7c93ff,#5eead4,#f5a524,#b8470f,#7c93ff)}
.am-dots{display:flex;gap:7px;flex-wrap:wrap;padding:4px 8px 8px}
.am-dots button{width:26px;height:26px;border-radius:50%;border:2px solid var(--t-line2);padding:0;cursor:pointer;position:relative}
.am-dots button.on{box-shadow:0 0 0 2px var(--t-surf),0 0 0 4px var(--t-accent)}
.app-note{font-size:12px;color:var(--t-text2);margin-top:10px}
.app-sec{display:grid;gap:10px;margin-top:20px}
.app-sec>b{font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--t-text3)}

.brand-logo img,.co-logo img{width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}
.co-logo.up{cursor:pointer;position:relative;overflow:hidden}
.co-logo.up:hover::after{content:'Yuklash';position:absolute;inset:0;background:rgba(0,0,0,.55);color:#fff;font-size:11px;display:grid;place-items:center;font-weight:600}
.co-sec{display:grid;gap:8px}.co-sec>b{font-size:11.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--t-text3)}
.brand-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.brand-row .swatch{width:28px;height:28px}
.swatch.custom{position:relative;overflow:hidden;background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red);cursor:pointer}
.swatch.custom input{position:absolute;inset:-6px;opacity:0;cursor:pointer;width:44px;height:44px}
.co-two{display:grid;gap:10px}
.co-two label{display:grid;gap:6px;font-size:12px;color:var(--t-text2)}
.co-two select{width:100%;box-sizing:border-box;background:var(--t-bg);border:1px solid var(--t-line2);color:var(--t-text);border-radius:12px;padding:9px 10px;font:inherit;font-size:13px}
.co-two label.chk{display:flex;align-items:center;gap:10px;color:var(--t-text);font-size:13px}
.tgroup{margin-top:16px}.tgroup:first-of-type{margin-top:6px}
.tgroup-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}
.tgroup-head b{font-size:14px;color:var(--t-text)}.tgroup-head span{font-size:12px;color:var(--t-text2)}
.fun-badge{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;padding:2px 8px;border-radius:99px;background:linear-gradient(135deg,#ff4d6d,#8b5cf6);color:#fff}
.rgb-row{display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:12px;padding:12px 14px;border:1px dashed var(--t-line2);border-radius:14px}
.rgb-row label{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--t-text2)}
.rgb-row input[type=color]{width:34px;height:34px;border:1px solid var(--t-line2);border-radius:10px;background:none;padding:2px;cursor:pointer}
.rgb-row code{font-size:11.5px;color:var(--t-text3)}.rgb-row>span{font-size:11.5px;color:var(--t-text3)}
.neo .modal.themes-modal{width:min(960px,96vw);max-width:960px;max-height:88vh;overflow:auto}
.neo .modal-bg.themes-bg{background:rgba(0,0,0,.18) !important;backdrop-filter:none !important}
.am-more{display:flex;align-items:center;gap:8px;width:100%;margin:8px 0 2px;padding:8px 10px;border-radius:10px;border:1px dashed var(--t-line2,rgba(255,255,255,.2));background:transparent;color:inherit;font:inherit;font-size:12.5px;cursor:pointer;text-align:left}
.am-more:hover{background:rgba(127,127,127,.12)}

/* ---------- Daftar: katakli maktab daftari ---------- */
.shell.shell.neo.th-daftar{background-color:var(--t-bg) !important;background-image:linear-gradient(rgba(47,84,214,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(47,84,214,.10) 1px,transparent 1px) !important;background-size:26px 26px !important}
.shell.shell.neo.th-daftar .sidebar{background:#fffdf6 !important;border-right:2px solid rgba(214,64,63,.6) !important;box-shadow:inset -5px 0 0 rgba(214,64,63,.08)}
.shell.shell.neo.th-daftar .page-head h1,.shell.shell.neo.th-daftar .card-head h3,.shell.shell.neo.th-daftar .brand b,.shell.shell.neo.th-daftar .stat-value{font-family:'Caveat','Kalam',cursive;font-weight:700;letter-spacing:.2px}
.shell.shell.neo.th-daftar .page-head h1{font-size:46px;line-height:1;position:relative;display:inline-block}
.shell.shell.neo.th-daftar .page-head h1::after{content:'';position:absolute;left:0;right:-6px;bottom:-8px;height:10px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 10' preserveAspectRatio='none'%3E%3Cpath d='M2 6 C25 1 40 9 65 5 S110 2 135 6 S180 8 198 3' fill='none' stroke='%23d6403f' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat;background-size:100% 100%;animation:dfInk 1.1s .25s ease-out both}
.shell.shell.neo.th-daftar .card-head h3{font-size:26px}
.shell.shell.neo.th-daftar .stat-value{font-size:40px;line-height:1}
.shell.shell.neo.th-daftar .card{background:var(--t-surf) !important;border:1.5px solid var(--t-line2) !important;border-radius:14px 22px 16px 24px / 22px 14px 24px 16px !important;box-shadow:var(--t-shadow) !important;backdrop-filter:none !important;position:relative;overflow:visible !important;animation:dfPaste .55s cubic-bezier(.2,.9,.3,1.25) both;transition:transform .25s,box-shadow .25s}
.shell.shell.neo.th-daftar .card::before{content:'';position:absolute;top:-9px;left:50%;width:58px;height:17px;margin-left:-29px;background:rgba(244,197,66,.55);border-left:2px dotted rgba(0,0,0,.12);border-right:2px dotted rgba(0,0,0,.12);transform:rotate(-2.5deg);pointer-events:none;z-index:2}
.shell.shell.neo.th-daftar .card:nth-child(2n)::before{transform:rotate(2deg);background:rgba(239,127,139,.5)}
.shell.shell.neo.th-daftar .card:nth-child(3n)::before{transform:rotate(-1deg);background:rgba(120,190,150,.5)}
.shell.shell.neo.th-daftar .card:nth-child(2){animation-delay:.07s}.shell.shell.neo.th-daftar .card:nth-child(3){animation-delay:.14s}.shell.shell.neo.th-daftar .card:nth-child(4){animation-delay:.21s}.shell.shell.neo.th-daftar .card:nth-child(5){animation-delay:.28s}
.shell.shell.neo.th-daftar .card:hover{transform:translateY(-4px) rotate(-.5deg);box-shadow:6px 7px 0 rgba(47,84,214,.17) !important}
.shell.shell.neo.th-daftar .sidebar nav button{border-radius:10px;font-weight:600}
.shell.shell.neo.th-daftar .sidebar nav button.active{background:linear-gradient(transparent 28%,rgba(255,224,102,.9) 28%,rgba(255,224,102,.9) 86%,transparent 86%) !important;color:var(--t-text) !important;box-shadow:none !important;border:0 !important;outline:0 !important}
.shell.shell.neo.th-daftar .brand-logo{background:var(--t-accent) !important;transform:rotate(-6deg)}
.shell.shell.neo.th-daftar .btn.primary,.shell.shell.neo.th-daftar button.primary{border-radius:12px 16px 12px 18px;box-shadow:2px 3px 0 rgba(30,37,64,.35)}
.shell.shell.neo.th-daftar .modal,.shell.shell.neo.th-daftar .acct-menu,.shell.shell.neo.th-daftar .search-pop,.shell.shell.neo.th-daftar .co-pop{background:#fffef8 !important;border:1.5px solid var(--t-line2) !important}
.df-bg{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.df-doodle{position:absolute;font-family:'Caveat',cursive;font-size:30px;font-weight:700;opacity:.3;transform:rotate(var(--r));animation:dfBob 6s ease-in-out infinite alternate;white-space:nowrap}
.df-plane{position:absolute;width:64px;top:16%;left:-80px;opacity:.75;animation:dfFly 22s linear infinite;filter:drop-shadow(2px 3px 0 rgba(47,84,214,.15))}
.df-pencil{position:absolute;width:120px;right:5%;bottom:3%;opacity:.55;transform:rotate(-18deg);transform-origin:left center;animation:dfWrite 2.4s ease-in-out infinite}
@keyframes dfInk{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes dfPaste{from{opacity:0;transform:translateY(-18px) rotate(-2.5deg) scale(.97)}to{opacity:1;transform:none}}
@keyframes dfBob{from{transform:translateY(0) rotate(var(--r))}to{transform:translateY(-9px) rotate(calc(var(--r) + 3deg))}}
@keyframes dfFly{0%{transform:translate(0,0) rotate(8deg)}30%{transform:translate(32vw,-6vh) rotate(-4deg)}60%{transform:translate(66vw,8vh) rotate(10deg)}100%{transform:translate(112vw,-4vh) rotate(-2deg)}}
@keyframes dfWrite{0%,100%{transform:rotate(-18deg) translate(0,0)}25%{transform:rotate(-14deg) translate(-14px,3px)}50%{transform:rotate(-20deg) translate(-26px,-2px)}75%{transform:rotate(-15deg) translate(-12px,4px)}}
.neo.calm .df-doodle,.neo.calm .df-plane,.neo.calm .df-pencil{animation:none !important}.neo.calm .df-plane{display:none}
.neo.calm.th-daftar .card,.neo.calm.th-daftar .page-head h1::after{animation:none !important}
.tp.th-daftar{background-image:linear-gradient(rgba(47,84,214,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(47,84,214,.14) 1px,transparent 1px);background-size:9px 9px}
@media (max-width:700px){.df-doodle:nth-child(n+4),.df-pencil{display:none}.page-head h1{font-size:38px}}
.btn.danger{background:var(--t-bad,#d92d2d) !important;color:#fff !important;border-color:transparent !important;display:inline-flex;align-items:center;gap:6px}
.two-btn{display:flex;gap:10px;justify-content:space-between}
.modal.confirm{max-width:440px}
.icon-btn+.icon-btn{margin-left:4px}

.drawer-bg{position:fixed;inset:0;background:rgba(0,0,0,.45);backdrop-filter:blur(4px);z-index:90;display:flex;justify-content:flex-end}
.drawer{width:min(560px,100vw);height:100%;background:var(--t-surf,#0e1626);border-left:1px solid var(--t-line2,rgba(255,255,255,.12));color:var(--t-text,#e5e7eb);display:flex;flex-direction:column;animation:drIn .22s ease-out;box-shadow:-20px 0 50px rgba(0,0,0,.4)}
@keyframes drIn{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
.drawer-head{display:flex;align-items:center;gap:8px;padding:18px 18px 14px;border-bottom:1px solid var(--t-line,rgba(255,255,255,.08));flex-wrap:wrap}
.drawer-head h3{margin:0;font-size:19px}.drawer-head .grow{flex:1}
.dbadge{font-size:11px;padding:3px 9px;border-radius:99px;background:color-mix(in srgb,var(--t-good,#34d399) 18%,transparent);color:var(--t-good,#34d399);border:1px solid color-mix(in srgb,var(--t-good,#34d399) 40%,transparent)}
.btn.sm{padding:7px 11px;font-size:12.5px}
.dtabs{display:flex;gap:4px;padding:0 14px;border-bottom:1px solid var(--t-line,rgba(255,255,255,.08))}
.dtabs button{background:none;border:none;border-bottom:2px solid transparent;color:var(--t-text2,#94a3b8);font:inherit;font-size:13.5px;padding:12px;cursor:pointer}
.dtabs button.on{color:var(--t-accent,#38bdf8);border-color:var(--t-accent,#38bdf8)}
.dbody{padding:16px;overflow:auto;display:flex;flex-direction:column;gap:10px}
.dcard{background:var(--t-bg,rgba(255,255,255,.04));border:1px solid var(--t-line,rgba(255,255,255,.08));border-radius:12px;padding:6px 14px}
.dcard h4{margin:10px 0 4px;font-size:15px}
.drow{display:flex;justify-content:space-between;gap:14px;padding:10px 0;font-size:13.5px;border-bottom:1px dashed var(--t-line,rgba(255,255,255,.08))}
.drow:last-child{border-bottom:none}.drow span{color:var(--t-text2,#94a3b8)}.drow b{text-align:right}
.dlink{cursor:pointer}.dlink:hover{border-color:var(--t-accent,#38bdf8)}
.clickrow{cursor:pointer}
.tchips{display:flex;gap:6px;flex-wrap:wrap}
.tchips i{font-style:normal;font-size:12px;padding:3px 9px;border-radius:99px;background:var(--t-bg,rgba(255,255,255,.06));border:1px solid var(--t-line,rgba(255,255,255,.1))}
.tchips i.more{color:var(--t-accent,#38bdf8)}
.sort-sel{padding:8px 10px;border-radius:10px;font:inherit;font-size:12.5px;background:var(--t-bg,rgba(255,255,255,.05));color:var(--t-text,#e5e7eb);border:1px solid var(--t-line2,rgba(255,255,255,.12))}

.stu-pick{max-height:340px;overflow:auto;display:flex;flex-direction:column;gap:6px}
.stu-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;border:1px solid var(--t-line,rgba(255,255,255,.08));cursor:pointer}
.stu-row.on{border-color:var(--t-accent,#38bdf8);background:color-mix(in srgb,var(--t-accent,#38bdf8) 12%,transparent)}
.stu-row input{accent-color:var(--t-accent,#38bdf8)}

.neo .dbody .search.mini,.dbody .stu-pick,.dbody .stu-row,.dbody .btn{flex:none}
.dbody .search{height:auto}

.perm-grid{display:flex;flex-direction:column;border:1px solid var(--t-line,rgba(255,255,255,.1));border-radius:12px;overflow:hidden}
.perm-h,.perm-r{display:grid;grid-template-columns:1fr 90px 100px;align-items:center;padding:10px 14px;gap:8px}
.perm-h{font-size:12px;color:var(--t-text2,#94a3b8);background:var(--t-bg,rgba(255,255,255,.04))}
.perm-r{border-top:1px solid var(--t-line,rgba(255,255,255,.08))}
.perm-h span:not(:first-child),.perm-r label{text-align:center;display:grid;place-items:center}
.perm-r input{width:18px;height:18px;accent-color:var(--t-accent,#38bdf8)}

.btn.icon-only{padding-left:12px;padding-right:12px}

.shell.shell.neo .co-logo:has(img),.shell.shell.neo .brand-logo:has(img){background:rgba(255,255,255,.07) !important;border:1px solid var(--t-line2,rgba(255,255,255,.14)) !important}
.co-logo img,.brand-logo img{object-fit:contain !important;padding:3px;box-sizing:border-box}
.neo .company-chip .co-logo{width:42px;height:42px;border-radius:12px}
.neo .brand-logo{width:44px;height:44px}

.sys-pill .spin{animation:syspin .9s linear infinite}
@keyframes syspin{to{transform:rotate(360deg)}}

.indiv{font-style:normal;font-size:11.5px;color:var(--t-accent,#38bdf8)}
`;
