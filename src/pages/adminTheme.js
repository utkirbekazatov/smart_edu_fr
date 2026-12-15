// Admin panel uchun yumshoq "Soft Dark Glass" mavzu. Faqat `.shell.neo` ichida ishlaydi.
export const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');

body:has(.shell.neo){background-color:#070b14 !important;background-image:none !important}
body:has(.shell.neo) #root{border-inline:none}

.shell.neo{
  --navy:#f1f5f9;--ink:#e2e8f0;--muted:#94a3b8;--line:rgba(255,255,255,.08);--bg:rgba(255,255,255,.03);
  --grid:rgba(255,255,255,.07);--axis:#94a3b8;--dot:#0f172a;--strong:#f8fafc;--blue:#38bdf8;--accent:#38bdf8;--violet:#818cf8;--mono:'Inter',system-ui,sans-serif;
  position:relative;height:calc(100vh - 24px);height:calc(100dvh - 24px);min-height:0;margin:12px;border-radius:24px;overflow:hidden;
  background:#090e1a !important;border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 64px rgba(0,0,0,.5);
  font-family:'Inter',system-ui,-apple-system,sans-serif;color:var(--ink)
}

/* --- Harakatlanuvchi Moving Blur animatsiyalari --- */
.blur-blob-1 { animation: moveBlob1 9s ease-in-out infinite alternate; }
.blur-blob-2 { animation: moveBlob2 11s ease-in-out infinite alternate; }
.blur-blob-3 { animation: moveBlob3 8s ease-in-out infinite alternate; }

@keyframes moveBlob1 {
  0%   { transform: translate(0px, 0px) scale(1); }
  100% { transform: translate(220px, 140px) scale(1.2); }
}
@keyframes moveBlob2 {
  0%   { transform: translate(0px, 0px) scale(1); }
  100% { transform: translate(-240px, -130px) scale(1.15); }
}
@keyframes moveBlob3 {
  0%   { transform: translate(0px, 0px) scale(0.95); }
  100% { transform: translate(-180px, 150px) scale(1.2); }
}

.neo .sidebar,.neo .main{position:relative;z-index:2}
.neo .sidebar{
  background:rgba(13,19,33,.48) !important;
  backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);
  border-right:1px solid rgba(255,255,255,.08);color:#94a3b8;width:240px
}
.neo .main{
  background:transparent !important;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.15) transparent
}
.neo .brand-logo{
  background:linear-gradient(135deg,rgba(56,189,248,.25),rgba(129,140,248,.25));
  border:1px solid rgba(255,255,255,.14);color:#7dd3fc;box-shadow:none
}
.neo .brand b{color:#f8fafc;font-family:'Plus Jakarta Sans',sans-serif;letter-spacing:-.01em}
.neo .brand span{font-size:11.5px;color:#94a3b8;letter-spacing:0}
.neo .sidebar nav button{color:#94a3b8;border:1px solid transparent;font-size:14px;font-weight:500;border-radius:12px}
.neo .sidebar nav button:hover{background:rgba(255,255,255,.06);color:#f1f5f9}
.neo .sidebar nav button.active{
  background:rgba(56,189,248,.16);border-color:rgba(56,189,248,.28);color:#f8fafc;box-shadow:none
}
.neo .sidebar nav button.active svg{color:#38bdf8}
.neo .logout{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);color:#cbd5e1}
.neo .logout:hover{background:rgba(248,113,113,.14);border-color:rgba(248,113,113,.3);color:#fca5a5}

.neo .topbar{
  background:rgba(13,19,33,.42) !important;
  backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);
  border-bottom:1px solid rgba(255,255,255,.08);padding:14px 28px
}
.neo .search{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:12px;color:var(--muted);max-width:none}
.neo .search input{color:var(--ink)}
.neo .search input::placeholder{color:var(--muted)}
.neo .sys-pill{
  margin-left:auto;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:500;
  color:#cbd5e1;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.05);
  padding:7px 13px;border-radius:999px;white-space:nowrap
}
.neo .sys-pill i{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 6px rgba(52,211,153,.6)}
.neo .sys-pill.wait i{background:#fbbf24;box-shadow:none;animation:blink 1.2s infinite}
.neo .sys-pill.err{color:#fca5a5}.neo .sys-pill.err i{background:#f87171;box-shadow:none}
@keyframes blink{50%{opacity:.3}}
.neo .avatar{background:rgba(56,189,248,.16);color:#7dd3fc;border:1px solid rgba(56,189,248,.25)}
.neo .avatar.lg{background:rgba(129,140,248,.18);color:#c7d2fe;border:1px solid rgba(129,140,248,.28)}
.neo .profile{margin-left:0}
.neo .profile b{color:#f8fafc;font-size:13.5px}.neo .profile span:not(.avatar){font-size:11.5px;color:#94a3b8}

.neo .content{padding:28px 30px 42px;position:relative}
.neo .page-head h1{color:#f8fafc;font-family:'Plus Jakarta Sans',sans-serif;font-size:28px;font-weight:700;letter-spacing:-.02em}
.neo .page-head p{color:#94a3b8;font-size:14px}
.neo .date-pill{
  display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.09);color:#cbd5e1;border-radius:12px;font-size:13px;padding:9px 14px
}
.neo .date-pill svg{color:#38bdf8}

/* --- Shaffof shisha kartochkalar --- */
.neo .card{
  background:rgba(17,24,39,.42) !important;
  border:1px solid rgba(255,255,255,.09);border-radius:18px;
  backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);
  box-shadow:0 8px 32px rgba(0,0,0,.2),inset 0 1px 0 rgba(255,255,255,.06)
}
.neo .card-head h3{font-family:'Plus Jakarta Sans',sans-serif;font-size:16px;font-weight:600;color:#f8fafc}
.neo .mono-sub{display:block;font-size:12px;color:var(--muted);margin-top:4px;font-weight:400}
.neo .tag,.neo .stat-code{display:none}
.neo .stat{position:relative;padding:20px 20px 12px}
.neo .stat-icon{width:46px;height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.07)}
.neo .stat-value{font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;font-size:26px;color:#f8fafc;line-height:1.1}
.neo .stat-label{font-size:13px;color:#94a3b8;margin-top:5px}
.neo .legend{font-size:12.5px;color:#94a3b8}

.neo .quick button{
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);
  color:#e2e8f0;border-radius:14px;font-size:13px;text-align:center
}
.neo .quick button:hover{
  background:rgba(255,255,255,.08);border-color:rgba(56,189,248,.4);
  box-shadow:0 10px 24px rgba(0,0,0,.22);transform:translateY(-2px)
}
.neo .quick button span{border:1px solid rgba(255,255,255,.07)}

.neo .activity{gap:10px 14px}
.neo .activity li{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px 14px}
.neo .activity b{color:#f1f5f9;font-size:13.5px}
.neo .activity span{font-size:12px;color:#94a3b8}
.neo .activity time{font-size:12px;color:#64748b;font-weight:400}

.neo .rank li{border-bottom:1px solid rgba(255,255,255,.07)}
.neo .rank b{color:#f1f5f9}.neo .rank div span{color:#94a3b8;font-size:12px}
.neo .rank em{background:rgba(56,189,248,.14);color:#7dd3fc;border:1px solid rgba(56,189,248,.22);font-size:12px}
.neo .donut-legend li{color:#cbd5e1}.neo .donut-legend b{color:#f8fafc}
.neo .link{color:#38bdf8;font-size:13px}
.neo .empty{color:#64748b}

.neo th{color:#94a3b8;font-size:11.5px;border-bottom:1px solid rgba(255,255,255,.09)}
.neo td{border-bottom:1px solid rgba(255,255,255,.06);color:#e2e8f0}
.neo tbody tr:hover td{background:rgba(255,255,255,.03)}
.neo td b,.neo .person{color:#f8fafc}
.neo .muted{color:#94a3b8}
.neo .chip{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#cbd5e1;font-size:12px}
.neo .icon-btn{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);color:#94a3b8}
.neo .icon-btn:hover{background:rgba(255,255,255,.1);color:#fff}
.neo .icon-btn.warn:hover{background:rgba(251,191,36,.15);border-color:rgba(251,191,36,.35);color:#fbbf24}
.neo .icon-btn.danger:hover{background:rgba(248,113,113,.15);border-color:rgba(248,113,113,.35);color:#f87171}
.neo .btn.primary{
  background:linear-gradient(135deg,#38bdf8,#6366f1);color:#fff;
  box-shadow:0 8px 20px rgba(56,189,248,.25);font-weight:600
}
.neo .btn.primary:hover{filter:brightness(1.08)}

.neo .form label{color:#cbd5e1;font-size:13px}
.neo .form input,.neo .form select{
  background:rgba(15,23,42,.65);border:1px solid rgba(255,255,255,.12);color:#f8fafc;font-family:inherit
}
.neo .form select option{background:#0f172a;color:#f8fafc}
.neo .form input:focus,.neo .form select:focus{border-color:#38bdf8;box-shadow:0 0 0 3px rgba(56,189,248,.18)}
.neo .hint{color:#94a3b8}
.neo .modal-bg{background:rgba(6,10,19,.65);backdrop-filter:blur(10px)}
.neo .modal{background:rgba(17,24,39,.85);backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,.12);box-shadow:0 25px 60px rgba(0,0,0,.6)}
.neo .modal-head h3{color:#f8fafc}
.neo .banner{background:rgba(248,113,113,.12);border-color:rgba(248,113,113,.3);color:#fecaca}
.neo .banner button{background:#ef4444;color:#fff}
.neo .loading{color:#94a3b8}.neo .spinner{border-color:rgba(255,255,255,.1);border-top-color:#38bdf8}
.neo .toast.ok{background:#059669;border:1px solid rgba(255,255,255,.15)}.neo .toast.err{background:#dc2626;border:1px solid rgba(255,255,255,.15)}

.neo .clickable{cursor:pointer}
.neo .stat.clickable:hover{border-color:rgba(56,189,248,.38);box-shadow:0 12px 32px rgba(0,0,0,.25);transform:translateY(-2px)}
.neo .stat.clickable{transition:.2s ease}
.neo .stat.clickable:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}
.neo .activity li.clickable:hover,.neo .rank li.clickable:hover{border-color:rgba(56,189,248,.3);background:rgba(255,255,255,.05)}
.neo .donut-legend li.clickable{padding:4px 6px;margin:-4px -6px;border-radius:8px}
.neo .donut-legend li.clickable:hover{background:rgba(255,255,255,.06)}
.neo .profile.clickable:hover b{color:#7dd3fc}
.neo button.sys-pill{cursor:pointer}.neo button.sys-pill:hover{border-color:rgba(56,189,248,.38)}
.neo .nav-count{
  margin-left:auto;font-style:normal;font-size:11px;background:rgba(255,255,255,.07);
  padding:2px 8px;border-radius:999px;color:#94a3b8
}
.neo .sidebar nav button.active .nav-count{background:rgba(56,189,248,.22);color:#7dd3fc}
.neo .linkish{background:none;border:none;padding:0;color:inherit;font:inherit;cursor:pointer;text-align:left}
.neo .linkish:hover{color:#38bdf8;text-decoration:underline}
.neo .search{position:relative}
.neo .search-clear{background:none;border:none;color:var(--muted);cursor:pointer;display:grid;place-items:center;padding:4px}
.neo .search-clear:hover{color:#fff}
.neo .search-pop{
  position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:40;background:rgba(17,24,39,.92);
  backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px;box-shadow:0 20px 50px rgba(0,0,0,.5);
  max-height:60vh;overflow:auto
}
.neo .sp-title{display:flex;align-items:center;gap:7px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);padding:8px 10px 4px}
.neo .sp-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;background:none;border:none;color:#f1f5f9;padding:9px 10px;border-radius:10px;cursor:pointer;text-align:left;font-family:inherit;font-size:13.5px}
.neo .sp-item:hover{background:rgba(56,189,248,.12)}
.neo .sp-item span{font-size:12px;color:var(--muted)}
.neo .sp-empty{padding:16px;text-align:center;color:var(--muted);font-size:13px}
.neo .need{background:rgba(251,191,36,.09);border:1px solid rgba(251,191,36,.28);border-radius:12px;padding:14px;color:#fde68a;font-size:13px;display:grid;gap:10px}
.neo .need-row{display:flex;gap:10px;flex-wrap:wrap}
.neo .btn.ghost{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#f8fafc;padding:8px 14px;font-size:13px}
.neo .btn.ghost:hover{border-color:#38bdf8;color:#7dd3fc}
.neo .btn.primary:disabled{opacity:.45;box-shadow:none;cursor:not-allowed}

@media(max-width:820px){
  .shell.neo{margin:0;border-radius:0;height:100vh;height:100dvh;border:none}
  .neo .sidebar{position:fixed;height:100%}
  .neo .topbar{padding:10px 14px}.neo .content{padding:20px 14px 32px}
  .neo .sys-pill{display:none}
  .neo .profile{margin-left:auto}
}

/* --- Yangi bo'limlar --- */
.neo .grid-2{display:grid;grid-template-columns:1.4fr 1fr;gap:20px;margin-top:20px}
.neo .grid-1{margin-top:20px}
@media(max-width:1000px){.neo .grid-2{grid-template-columns:1fr}}
.neo .tabs{display:flex;gap:4px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:3px}
.neo .tabs button{background:none;border:none;color:var(--muted);font:inherit;font-size:12.5px;padding:5px 11px;border-radius:7px;cursor:pointer}
.neo .tabs button.on{background:rgba(56,189,248,.2);color:#7dd3fc}
.neo .count-chip{font-size:11.5px;color:#7dd3fc;background:rgba(56,189,248,.12);border:1px solid rgba(56,189,248,.25);border-radius:999px;padding:4px 11px}
.neo .legend{margin-bottom:6px}
.neo .sched{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.neo .sched li{display:grid;grid-template-columns:62px 1fr auto;gap:14px;align-items:center;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px 14px;text-align:left}
.neo .sched li:hover{border-color:rgba(56,189,248,.3);background:rgba(255,255,255,.05)}
.neo .sched time{font-weight:700;color:#f8fafc;font-size:15px}
.neo .sched b{display:block;color:#f1f5f9;font-size:13.5px}.neo .sched div span{font-size:12px;color:#94a3b8}
.neo .st{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.04em;padding:4px 10px;border-radius:999px;border:1px solid}
.neo .st.done{color:#34d399;background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.3)}
.neo .st.live{color:#38bdf8;background:rgba(56,189,248,.14);border-color:rgba(56,189,248,.35)}
.neo .st.soon{color:#fbbf24;background:rgba(251,191,36,.12);border-color:rgba(251,191,36,.3)}
.neo .st.later{color:#94a3b8;background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
.neo .mon{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.neo .mon div{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:14px;display:grid;gap:4px;text-align:left}
.neo .mon svg{color:#38bdf8}.neo .mon span{font-size:12px;color:#94a3b8}.neo .mon b{font-size:17px;color:#f8fafc}
.neo .mon b.good{color:#34d399}.neo .mon b.bad{color:#f87171}
.neo .theme-btn{display:flex;align-items:center;gap:7px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);color:#cbd5e1;font:inherit;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;padding:8px 13px;border-radius:999px;cursor:pointer;white-space:nowrap}
.neo .theme-btn:hover{border-color:rgba(56,189,248,.4)}
.neo .profile{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);padding:6px 12px;border-radius:12px;text-align:left;color:#94a3b8}
.neo .profile div{display:grid}
.neo .acct-wrap{position:relative;margin-top:auto;z-index:5}
.neo .acct{width:100%;display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);color:#94a3b8;padding:10px 12px;border-radius:14px;cursor:pointer;font:inherit;text-align:left}
.neo .acct div{display:grid;flex:1}.neo .acct b{color:#f8fafc;font-size:13.5px}.neo .acct span:not(.avatar){font-size:11.5px}
.neo .acct:hover{border-color:rgba(56,189,248,.35)}
.neo .acct-menu{position:absolute;bottom:calc(100% + 8px);left:0;right:0;background:rgba(17,24,39,.96);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:6px;display:grid;gap:2px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.neo .acct-menu button{display:flex;align-items:center;gap:9px;background:none;border:none;color:#e2e8f0;font:inherit;font-size:13.5px;padding:9px 10px;border-radius:9px;cursor:pointer;text-align:left}
.neo .acct-menu button:hover{background:rgba(255,255,255,.07)}.neo .acct-menu .out{color:#fca5a5}
@media(max-width:820px){.neo .theme-btn{font-size:0;padding:8px 10px;gap:0}.neo .profile div{display:none}}

/* --- Kunduzgi mavzu --- */
.shell.neo.day{
  --grid:rgba(15,23,42,.1);--axis:#64748b;--dot:#fff;--strong:#0f172a;--muted:#64748b;--ink:#1e293b;
  background:#eef2f9 !important;color:#1e293b;border-color:rgba(15,23,42,.1)
}
body:has(.shell.neo.day){background-color:#dfe5f0 !important}
.shell.neo.day .sidebar{background:rgba(255,255,255,.7) !important;border-right-color:rgba(15,23,42,.08)}
.shell.neo.day .topbar{background:rgba(255,255,255,.6) !important;border-bottom-color:rgba(15,23,42,.08)}
.shell.neo.day .card{background:rgba(255,255,255,.72) !important;border-color:rgba(15,23,42,.08) !important;box-shadow:0 8px 28px rgba(15,23,42,.07)}
.shell.neo.day .modal{background:rgba(255,255,255,.95)}
.shell.neo.day .brand b,.shell.neo.day .page-head h1,.shell.neo.day .card-head h3,.shell.neo.day .stat-value,
.shell.neo.day .acct b,.shell.neo.day .profile b,.shell.neo.day .sched time,.shell.neo.day .sched b,.shell.neo.day .mon b,
.shell.neo.day .activity b,.shell.neo.day .rank b,.shell.neo.day .donut-legend b,.shell.neo.day td b,.shell.neo.day .person,
.shell.neo.day .modal-head h3,.shell.neo.day .sidebar nav button.active{color:#0f172a}
.shell.neo.day .sidebar nav button,.shell.neo.day .brand span,.shell.neo.day .page-head p,.shell.neo.day .stat-label,
.shell.neo.day .legend,.shell.neo.day th,.shell.neo.day .muted,.shell.neo.day .acct,.shell.neo.day .profile,
.shell.neo.day .sched div span,.shell.neo.day .mon span,.shell.neo.day .activity span,.shell.neo.day .rank div span{color:#64748b}
.shell.neo.day td,.shell.neo.day .donut-legend li,.shell.neo.day .form label,.shell.neo.day .quick button{color:#1e293b}
.shell.neo.day .sidebar nav button:hover{background:rgba(15,23,42,.05);color:#0f172a}
.shell.neo.day .search,.shell.neo.day .date-pill,.shell.neo.day .sys-pill,.shell.neo.day .theme-btn,.shell.neo.day .profile,
.shell.neo.day .acct,.shell.neo.day .tabs,.shell.neo.day .icon-btn,.shell.neo.day .chip{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.1);color:#334155}
.shell.neo.day .search input{color:#0f172a}
.shell.neo.day .activity li,.shell.neo.day .sched li,.shell.neo.day .mon div,.shell.neo.day .quick button{background:rgba(15,23,42,.03);border-color:rgba(15,23,42,.08)}
.shell.neo.day td,.shell.neo.day th{border-bottom-color:rgba(15,23,42,.08)}
.shell.neo.day .form input,.shell.neo.day .form select{background:#fff;color:#0f172a;border-color:rgba(15,23,42,.15)}
.shell.neo.day .search-pop,.shell.neo.day .acct-menu{background:rgba(255,255,255,.97);border-color:rgba(15,23,42,.12)}
.shell.neo.day .sp-item,.shell.neo.day .acct-menu button{color:#0f172a}
.shell.neo.day .tabs button.on{background:rgba(56,189,248,.22);color:#0369a1}
.shell.neo.day .avatar,.shell.neo.day .avatar.lg{color:#4338ca}
.shell.neo.day .logout,.shell.neo.day .btn.ghost{color:#334155;background:rgba(15,23,42,.05);border-color:rgba(15,23,42,.12)}

/* --- O'quvchilar sahifasi --- */
.neo .head-actions{display:flex;gap:10px;flex-wrap:wrap}
.neo .mini-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:18px}
.neo .mini-stats .card{display:flex;align-items:center;gap:14px;padding:16px 18px}
.neo .mini-stats b{display:block;font-size:26px;color:#f8fafc;font-family:'Plus Jakarta Sans',sans-serif;line-height:1.1}
.neo .mini-stats span:not(.ms-ico){font-size:12.5px;color:#94a3b8}
.neo .ms-ico{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:rgba(56,189,248,.14);color:#38bdf8}
.neo .ms-ico.g{background:rgba(52,211,153,.14);color:#34d399}.neo .ms-ico.v{background:rgba(129,140,248,.14);color:#818cf8}
.neo .filter-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.07)}
.neo .seg{display:flex;gap:4px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:3px;flex-wrap:wrap}
.neo .seg button{background:none;border:none;color:#94a3b8;font:inherit;font-size:12.5px;padding:6px 12px;border-radius:7px;cursor:pointer}
.neo .seg button em{font-style:normal;opacity:.7;margin-left:4px}
.neo .seg button.on{background:rgba(56,189,248,.2);color:#7dd3fc}
.neo .search.mini{flex:0 1 240px;padding:7px 12px}
.neo .person{display:flex;align-items:center;gap:12px}
.neo .pn{display:grid;text-align:left}.neo .pn small{font-size:11px;color:#64748b}
@media(max-width:700px){.neo .mini-stats{grid-template-columns:1fr}}
.shell.neo.day .mini-stats b{color:#0f172a}.shell.neo.day .seg{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.1)}
.shell.neo.day .seg button.on{color:#0369a1}.shell.neo.day .filter-bar{border-bottom-color:rgba(15,23,42,.08)}
.neo .ms-ico.y{background:rgba(251,191,36,.14);color:#fbbf24}
.neo .avatar.sq{border-radius:10px;font-size:12px;font-weight:700}
.neo .mini-stats b{word-break:break-word}
.neo .set-grid{display:grid;grid-template-columns:1.2fr 1fr;gap:20px;align-items:start}
.neo .set-col{display:grid;gap:20px}
@media(max-width:1000px){.neo .set-grid{grid-template-columns:1fr}}
.neo .card-head h3 svg{vertical-align:-3px;margin-right:6px;color:#38bdf8}
.neo .pw-field{position:relative;display:block}.neo .pw-field input{width:100%;padding-right:42px}
.neo .pw-field button{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:#94a3b8;cursor:pointer;display:grid;place-items:center;padding:6px}
.neo .strength{display:flex;justify-content:space-between;font-size:11px;letter-spacing:.05em;color:#94a3b8}.neo .strength b{color:#7dd3fc}
.neo .meter{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.neo .meter i{height:5px;border-radius:99px;background:rgba(255,255,255,.1)}
.neo .meter i.on{background:#f87171}.neo .meter i.on.s2{background:#fbbf24}.neo .meter i.on.s3{background:#38bdf8}.neo .meter i.on.s4{background:#34d399}
.neo .hint.bad{color:#f87171}
.neo .kv{margin:0;display:grid;gap:10px}
.neo .kv div{display:flex;justify-content:space-between;gap:12px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:11px 14px;text-align:left}
.neo .kv dt{color:#94a3b8;font-size:13px}.neo .kv dd{margin:0;color:#f8fafc;font-weight:600;font-size:13.5px;text-align:right}
.neo .kv dd.good{color:#34d399}.neo .kv dd.bad{color:#f87171}
.neo .btn.wide{width:100%;margin-top:14px;justify-content:center;display:flex;align-items:center;gap:8px}
.neo .seg.wide{display:grid;grid-template-columns:1fr 1fr}.neo .seg.wide button{display:flex;align-items:center;justify-content:center;gap:7px;padding:9px}
.shell.neo.day .kv div{background:rgba(15,23,42,.03);border-color:rgba(15,23,42,.08)}.shell.neo.day .kv dd{color:#0f172a}
.shell.neo.day .meter i{background:rgba(15,23,42,.1)}
.neo .tag,.neo .stat-code{margin-left:auto}
.neo .stat{position:relative}.neo .stat-code{position:absolute;top:14px;right:16px}
.neo .mini-stats .card{position:relative}.neo .mini-stats .tag{position:absolute;top:12px;right:14px}
.neo .card-head .tag{align-self:flex-start}

/* ===== KIBER mavzu ===== */
.shell.neo.cyber{
  --mono:'JetBrains Mono',ui-monospace,Menlo,monospace;
  background-color:#070d12 !important;
  background-image:linear-gradient(rgba(34,211,238,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(34,211,238,.05) 1px,transparent 1px) !important;
  background-size:32px 32px;border-color:rgba(34,211,238,.22);box-shadow:0 0 0 1px rgba(34,211,238,.06),0 24px 64px rgba(0,0,0,.6)
}
.neo.cyber .tag,.neo.cyber .stat-code,.shell.neo.cyber .tag,.shell.neo.cyber .stat-code{
  display:inline-block;font-family:var(--mono);font-size:10px;letter-spacing:.1em;color:#22d3ee;text-transform:uppercase
}
.shell.neo.cyber th,.shell.neo.cyber .sys-pill,.shell.neo.cyber .theme-btn,.shell.neo.cyber .mono-sub,.shell.neo.cyber .count-chip,
.shell.neo.cyber .seg button,.shell.neo.cyber .tabs button,.shell.neo.cyber .brand span,.shell.neo.cyber .pn small,.shell.neo.cyber .strength,
.shell.neo.cyber .st,.shell.neo.cyber .nav-count,.shell.neo.cyber .stat-label,.shell.neo.cyber .sched time,.shell.neo.cyber .muted,.shell.neo.cyber .kv dt{font-family:var(--mono)}
.shell.neo.cyber th{text-transform:uppercase;letter-spacing:.08em;font-size:10.5px}
.shell.neo.cyber .card{border-color:rgba(34,211,238,.15) !important}
.shell.neo.cyber .sidebar nav button.active{background:rgba(34,211,238,.12);border-color:rgba(34,211,238,.5);box-shadow:0 0 16px rgba(34,211,238,.2)}
.shell.neo.cyber .sidebar nav button.active svg,.shell.neo.cyber .link,.shell.neo.cyber .mon svg{color:#22d3ee}
.shell.neo.cyber .btn.primary{background:#22d3ee;color:#04141a;box-shadow:0 0 20px rgba(34,211,238,.35)}
.shell.neo.cyber .tabs button.on,.shell.neo.cyber .seg button.on{background:rgba(34,211,238,.16);color:#67e8f9}
.shell.neo.cyber .sys-pill{text-transform:uppercase;letter-spacing:.06em;font-size:11px}

/* ===== TUNGI (Dark) mavzu: sokin, tekis, neonsiz ===== */
body:has(.shell.neo.dark){background-color:#07080a !important}
.shell.neo.dark{background:#0e1014 !important;border-color:#23262e;box-shadow:0 20px 50px rgba(0,0,0,.5);--accent:#60a5fa}
.shell.neo.dark .sidebar,.shell.neo.dark .topbar{background:#13161b !important;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:#23262e}
.shell.neo.dark .card{background:#171a20 !important;backdrop-filter:none;-webkit-backdrop-filter:none;border-color:#23262e !important;box-shadow:none}
.shell.neo.dark .modal{background:#171a20;backdrop-filter:none}
.shell.neo.dark .search,.shell.neo.dark .date-pill,.shell.neo.dark .sys-pill,.shell.neo.dark .theme-btn,.shell.neo.dark .profile,
.shell.neo.dark .acct,.shell.neo.dark .tabs,.shell.neo.dark .seg,.shell.neo.dark .icon-btn,.shell.neo.dark .chip,.shell.neo.dark .kv div,
.shell.neo.dark .sched li,.shell.neo.dark .mon div,.shell.neo.dark .activity li,.shell.neo.dark .quick button{background:#1c2027;border-color:#2a2e38}
.shell.neo.dark .sidebar nav button.active{background:#222833;border-color:#2f3541;box-shadow:none;color:#f1f5f9}
.shell.neo.dark .sidebar nav button.active svg,.shell.neo.dark .link,.shell.neo.dark .mon svg,.shell.neo.dark .date-pill svg{color:#60a5fa}
.shell.neo.dark .btn.primary{background:#3b82f6;box-shadow:none}
.shell.neo.dark .tabs button.on,.shell.neo.dark .seg button.on{background:#2a3446;color:#bfdbfe}
.shell.neo.dark .form input,.shell.neo.dark .form select{background:#12151a;border-color:#2a2e38}
.shell.neo.dark .search-pop,.shell.neo.dark .acct-menu{background:#171a20}
.shell.neo.dark .stat.clickable:hover,.shell.neo.dark .quick button:hover{box-shadow:none;border-color:#3b4252}
.shell.neo.dark .brand-logo{background:#222833;border-color:#2f3541;color:#93c5fd}
.shell.neo.dark .rank em,.shell.neo.dark .count-chip{background:#222833;border-color:#2f3541;color:#93c5fd}
.neo .seg.three{display:grid;grid-template-columns:repeat(3,1fr)}
.neo .stat-code{top:9px !important}.neo .stat .stat-top{padding-top:10px}
.neo .stat-value{font-size:24px;word-break:keep-all}

/* ===== KIBER: HUD / sci-fi (to'q ko'k + neon qizil, cyan) ===== */
.cy-bg{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.cy-orb{position:absolute;top:0;left:0;border-radius:50%;filter:blur(70px);mix-blend-mode:screen;will-change:transform}
.cy-ring{position:absolute;left:50%;top:50%;width:min(88vh,900px);aspect-ratio:1;margin:calc(min(88vh,900px) / -2) 0 0 calc(min(88vh,900px) / -2);opacity:.5}
.cy-ring circle{fill:none;stroke:rgba(34,229,255,.28);stroke-width:1.2;stroke-dasharray:2 7}
.cy-ring .arc{stroke:#ff4d6d;stroke-width:3;stroke-dasharray:120 1080;stroke-linecap:round;filter:drop-shadow(0 0 6px #ff4d6d)}
.cy-ring .arc2{stroke:#22e5ff;stroke-width:3;stroke-dasharray:90 860;stroke-linecap:round;filter:drop-shadow(0 0 6px #22e5ff)}
.cy-ring .thin{stroke:rgba(79,125,255,.45);stroke-dasharray:none}
.cy-ring.r1{animation:cySpin 38s linear infinite}
.cy-ring.r2{animation:cySpin 26s linear infinite reverse}
.cy-ring.r3{animation:cySpin 60s linear infinite}
@keyframes cySpin{to{transform:rotate(360deg)}}

.shell.neo.cyber{
  background-color:#020821 !important;
  background-image:
    radial-gradient(ellipse at 50% 45%,rgba(30,64,175,.28),transparent 62%),
    linear-gradient(rgba(34,229,255,.06) 1px,transparent 1px),
    linear-gradient(90deg,rgba(34,229,255,.06) 1px,transparent 1px) !important;
  background-size:100% 100%,30px 30px,30px 30px;
  border-color:rgba(34,229,255,.35);
  box-shadow:0 0 0 1px rgba(34,229,255,.1),0 0 60px rgba(30,80,255,.25),0 24px 64px rgba(0,0,0,.7)
}
body:has(.shell.neo.cyber){background-color:#010414 !important}
.shell.neo.cyber .sidebar{background:rgba(3,10,38,.72) !important;border-right:1px solid rgba(34,229,255,.22)}
.shell.neo.cyber .topbar{background:rgba(3,10,38,.6) !important;border-bottom:1px solid rgba(34,229,255,.2)}
.shell.neo.cyber .card{
  background:linear-gradient(160deg,rgba(8,22,78,.55),rgba(3,10,40,.5)) !important;
  border:1px solid rgba(34,229,255,.28) !important;position:relative;
  box-shadow:0 0 22px rgba(30,80,255,.16),inset 0 0 30px rgba(34,229,255,.04)
}
.shell.neo.cyber .card::before,.shell.neo.cyber .card::after{content:'';position:absolute;width:14px;height:14px;pointer-events:none}
.shell.neo.cyber .card::before{top:-1px;left:-1px;border-top:2px solid #22e5ff;border-left:2px solid #22e5ff;border-top-left-radius:6px;filter:drop-shadow(0 0 4px #22e5ff)}
.shell.neo.cyber .card::after{bottom:-1px;right:-1px;border-bottom:2px solid #ff4d6d;border-right:2px solid #ff4d6d;border-bottom-right-radius:6px;filter:drop-shadow(0 0 4px #ff4d6d)}
.shell.neo.cyber .card-head h3,.shell.neo.cyber .page-head h1{text-shadow:0 0 14px rgba(34,229,255,.35)}
.shell.neo.cyber .sidebar nav button.active{background:linear-gradient(90deg,rgba(34,229,255,.22),rgba(34,229,255,.05));border-color:#22e5ff;box-shadow:0 0 18px rgba(34,229,255,.35),inset 3px 0 0 #ff4d6d}
.shell.neo.cyber .btn.primary{background:linear-gradient(135deg,#22e5ff,#3b5bff);color:#02101f;font-weight:700;box-shadow:0 0 24px rgba(34,229,255,.5)}
.shell.neo.cyber .btn.ghost,.shell.neo.cyber .theme-btn,.shell.neo.cyber .sys-pill,.shell.neo.cyber .search,.shell.neo.cyber .profile,.shell.neo.cyber .acct,.shell.neo.cyber .date-pill{border-color:rgba(34,229,255,.3);background:rgba(8,22,78,.45)}
.shell.neo.cyber .sys-pill i{background:#2effc4;box-shadow:0 0 10px #2effc4}
.shell.neo.cyber .stat-value,.shell.neo.cyber .mini-stats b{text-shadow:0 0 16px rgba(34,229,255,.45)}
.shell.neo.cyber .tag,.shell.neo.cyber .stat-code{color:#ff4d6d;text-shadow:0 0 8px rgba(255,77,109,.6)}
.shell.neo.cyber .chart-svg path,.shell.neo.cyber .spark path{filter:drop-shadow(0 0 5px currentColor)}
.shell.neo.cyber .chart-svg path[stroke],.shell.neo.cyber .spark path[stroke]{filter:drop-shadow(0 0 6px rgba(34,229,255,.7))}
.shell.neo.cyber .quick button{background:rgba(8,22,78,.4);border-color:rgba(34,229,255,.25)}
.shell.neo.cyber .quick button:hover{border-color:#22e5ff;box-shadow:0 0 22px rgba(34,229,255,.35)}
.shell.neo.cyber th{color:#7dd3fc}
.shell.neo.cyber .st.live{color:#22e5ff}.shell.neo.cyber .rank em,.shell.neo.cyber .count-chip{color:#22e5ff;border-color:rgba(34,229,255,.4);background:rgba(34,229,255,.1)}
.shell.neo.cyber .main,.shell.neo.cyber .sidebar{z-index:2}

/* ===== Sahifalar o'tish animatsiyasi ===== */
.neo .page-anim{animation:pgIn .35s ease both}
@keyframes pgIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}

/* Kiber: PowerPoint "transition" kabi — skanerlash chizig'i + blur/glitch bilan ochilish */
.shell.neo.cyber .page-anim{animation:cyIn .75s cubic-bezier(.2,.8,.2,1) both}
@keyframes cyIn{
  0%{opacity:0;transform:translateX(70px) scale(.97);filter:blur(10px) hue-rotate(40deg);clip-path:inset(0 100% 0 0)}
  35%{opacity:1;filter:blur(3px) hue-rotate(-20deg);clip-path:inset(0 35% 0 0)}
  50%{transform:translateX(-6px) scale(1);filter:blur(1px) drop-shadow(3px 0 0 rgba(255,77,109,.7)) drop-shadow(-3px 0 0 rgba(34,229,255,.7))}
  60%{transform:translateX(3px)}
  100%{opacity:1;transform:none;filter:none;clip-path:inset(0 0 0 0)}
}
.shell.neo.cyber .page-anim .card,.shell.neo.cyber .page-anim .page-head{animation:cyCard .6s cubic-bezier(.2,.8,.2,1) both}
.shell.neo.cyber .page-anim > *:nth-child(2) .card,.shell.neo.cyber .page-anim > *:nth-child(2) > .card{animation-delay:.08s}
.shell.neo.cyber .page-anim > *:nth-child(3) .card,.shell.neo.cyber .page-anim > *:nth-child(3) > .card{animation-delay:.16s}
.shell.neo.cyber .page-anim > *:nth-child(4) .card{animation-delay:.24s}
@keyframes cyCard{from{opacity:0;transform:translateY(22px) scale(.98)}to{opacity:1;transform:none}}
.cy-sweep{position:absolute;top:0;bottom:0;left:0;width:140px;z-index:20;pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(34,229,255,.0) 10%,rgba(34,229,255,.45) 80%,#22e5ff 96%,rgba(255,77,109,.9) 100%);
  filter:drop-shadow(0 0 14px #22e5ff);animation:cySweep .8s cubic-bezier(.6,0,.3,1) both}
@keyframes cySweep{0%{transform:translateX(-160px);opacity:1}90%{opacity:1}100%{transform:translateX(calc(100vw));opacity:0}}
@media(prefers-reduced-motion:reduce){.neo .page-anim,.shell.neo.cyber .page-anim,.shell.neo.cyber .page-anim .card,.cy-sweep{animation:none !important}}

/* HUD fon animatsiyalari */
.cy-hud{position:absolute;inset:0;width:100%;height:100%;opacity:.8;mix-blend-mode:screen}
.hud-spin,.hud-spin-rev,.hud-meridian,.hud-bar,.hud-drift,.hud-pulse,.hud-flicker{transform-box:view-box}
.hud-spin{animation:cySpin 22s linear infinite;transform-box:fill-box;transform-origin:center}
.hud-spin-rev{animation:cySpin 34s linear infinite reverse;transform-box:fill-box;transform-origin:center}
.cy-hud g[transform] .hud-spin,.cy-hud g[transform] .hud-spin-rev{transform-origin:0 0;transform-box:view-box}
.hud-meridian{transform-box:fill-box;transform-origin:center;animation:cyMeridian 7.8s linear infinite}
@keyframes cyMeridian{0%{transform:scaleX(1)}50%{transform:scaleX(.02)}100%{transform:scaleX(1)}}
.hud-drift{animation:cyDrift 16s ease-in-out infinite alternate}
@keyframes cyDrift{from{transform:translateX(-24px)}to{transform:translateX(24px)}}
.hud-pulse{animation:cyPulse 2.4s ease-in-out infinite}
@keyframes cyPulse{50%{opacity:.35}}
.hud-flicker{animation:cyFlick 3s ease-in-out infinite}
@keyframes cyFlick{0%,100%{opacity:1}45%{opacity:.25}60%{opacity:.8}}
.hud-bar{transform-box:fill-box;transform-origin:center;animation:cyBar 1.8s ease-in-out infinite}
@keyframes cyBar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1.2)}}
.hud-line{stroke-dasharray:400;animation:cyLine 6s linear infinite}
@keyframes cyLine{from{stroke-dashoffset:400}to{stroke-dashoffset:-400}}
@media(prefers-reduced-motion:reduce){.cy-hud *{animation:none !important}}

/* Kontent o'qilishi uchun: HUD fonni biroz xiralashtirib, kartalarni zichroq qilamiz */
.cy-hud{opacity:.6}
.shell.neo.cyber .card{background:linear-gradient(160deg,rgba(6,16,60,.84),rgba(2,8,32,.8)) !important;backdrop-filter:blur(6px)}
.shell.neo.cyber .sidebar{background:rgba(2,8,32,.82) !important}
.shell.neo.cyber .topbar{background:rgba(2,8,32,.78) !important}
@keyframes cyDrift{from{transform:translate(500px,350px) translateX(-9px)}to{transform:translate(500px,350px) translateX(9px)}}

/* Hisob menyusi */
.neo .acct svg.flip{transform:rotate(180deg)}.neo .acct svg{transition:.2s}
.neo .acct-menu{padding:8px;gap:2px;bottom:calc(100% + 10px);max-height:75vh;overflow:auto}
.neo .am-head{display:flex;align-items:center;gap:10px;padding:8px 8px 12px;text-align:left}
.neo .am-head div{display:grid}.neo .am-head b{color:#f8fafc;font-size:13.5px}.neo .am-head span:not(.avatar){font-size:11.5px;color:#94a3b8}
.neo .am-label{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#64748b;padding:4px 10px}
.neo .am-themes{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:2px 4px 6px}
.neo .acct-menu .am-themes button{justify-content:center;gap:5px;font-size:12px;padding:8px 4px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09)}
.neo .acct-menu .am-themes button.on{border-color:#22e5ff;color:#67e8f9;background:rgba(34,229,255,.12)}
.neo .am-sep{height:1px;background:rgba(255,255,255,.08);margin:6px 2px}
.neo kbd{font-family:var(--mono,monospace);font-size:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-bottom-width:2px;border-radius:6px;padding:2px 8px;color:#f8fafc}
.shell.neo.day .am-head b,.shell.neo.day kbd{color:#0f172a}.shell.neo.day .am-themes button{background:rgba(15,23,42,.04);border-color:rgba(15,23,42,.1)}

/* Tizim sozlamalari */
.neo .grid-2.one{grid-template-columns:1fr}
.neo .opts{display:grid;gap:10px}
.neo .opt{display:flex;justify-content:space-between;align-items:center;gap:14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:12px 14px;cursor:pointer;text-align:left}
.neo .opt:hover{border-color:rgba(56,189,248,.3)}
.neo .opt div{display:grid}.neo .opt b{color:#f1f5f9;font-size:13.5px}.neo .opt span{font-size:12px;color:#94a3b8}
.neo .sw{appearance:none;-webkit-appearance:none;flex:none;width:42px;height:24px;border-radius:99px;background:rgba(255,255,255,.14);position:relative;cursor:pointer;transition:.2s;border:none}
.neo .sw::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:.2s}
.neo .sw:checked{background:#22d3ee}.neo .sw:checked::after{transform:translateX(18px)}
.neo .opt-sel{display:grid;gap:6px;margin-top:14px;font-size:13px;color:#cbd5e1;text-align:left}
.neo .opt-sel select{background:rgba(15,23,42,.65);border:1px solid rgba(255,255,255,.12);color:#f8fafc;border-radius:10px;padding:10px 12px;font:inherit}
.shell.neo.dark .opt{background:#1c2027;border-color:#2a2e38}
.shell.neo.day .opt{background:rgba(15,23,42,.03);border-color:rgba(15,23,42,.08)}.shell.neo.day .opt b{color:#0f172a}
.shell.neo.day .sw{background:rgba(15,23,42,.18)}.shell.neo.day .opt-sel{color:#334155}.shell.neo.day .opt-sel select{background:#fff;color:#0f172a;border-color:rgba(15,23,42,.15)}
.neo.calm .page-anim,.neo.calm .page-anim *,.neo.calm .cy-sweep,.neo.calm .cy-hud *{animation:none !important}

/* Hisob menyusi: gorizontal aylantirish yo'q */
.neo .acct-menu{overflow-x:hidden !important;overflow-y:auto;scrollbar-width:none;box-sizing:border-box}
.neo .acct-menu::-webkit-scrollbar{display:none}
.neo .acct-menu>button{width:100%;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.neo .am-themes{min-width:0}
.neo .acct-menu .am-themes button{min-width:0;width:auto;padding:8px 2px;font-size:11.5px;gap:4px;overflow:hidden}
.neo .acct-menu .am-themes svg{flex:none}
.neo .am-head div{min-width:0}.neo .am-head span:not(.avatar){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.neo .main{overflow-x:hidden}

/* Kompaniya chipi va oynasi */
.neo .company-chip{display:flex;align-items:center;gap:10px;cursor:pointer;font:inherit;color:#94a3b8;text-align:left}
.neo .company-chip:hover{border-color:rgba(56,189,248,.45)}
.neo .company-chip div{display:grid}.neo .company-chip b{color:#f8fafc;font-size:13.5px}.neo .company-chip span:not(.co-logo){font-size:11.5px}
.neo .co-logo{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;font-weight:800;color:#04141a;background:linear-gradient(135deg,#22d3ee,#6366f1);flex:none}
.neo .co-logo.big{width:60px;height:60px;border-radius:16px;font-size:26px}
.neo .modal.wide{width:min(640px,94vw);max-height:90vh;overflow:auto}
.neo .co-body{display:grid;gap:16px;text-align:left}
.neo .co-hero{display:flex;gap:14px;align-items:center}
.neo .co-names{display:grid;gap:8px;flex:1;min-width:0}
.neo .co-names input,.neo .co-fields input{width:100%;box-sizing:border-box;background:rgba(15,23,42,.6);border:1px solid rgba(255,255,255,.12);color:#f8fafc;border-radius:10px;padding:10px 12px;font:inherit}
.neo .co-names input:first-child{font-weight:700;font-size:16px}
.neo .co-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.neo .co-stats div{display:grid;gap:2px;justify-items:center;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:12px 6px}
.neo .co-stats svg{color:#38bdf8}.neo .co-stats b{font-size:20px;color:#f8fafc}.neo .co-stats span{font-size:11.5px;color:#94a3b8}
.neo .co-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.neo .co-fields label{display:grid;gap:6px;font-size:12px;color:#94a3b8}.neo .co-fields label span{display:flex;align-items:center;gap:6px}
.neo .co-actions{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap}
@media(max-width:640px){.neo .co-fields{grid-template-columns:1fr}.neo .co-stats{grid-template-columns:repeat(2,1fr)}.neo .company-chip div{display:none}}
.shell.neo.day .company-chip b,.shell.neo.day .co-stats b{color:#0f172a}
.shell.neo.day .co-names input,.shell.neo.day .co-fields input{background:#fff;color:#0f172a;border-color:rgba(15,23,42,.15)}
.shell.neo.day .co-stats div{background:rgba(15,23,42,.03);border-color:rgba(15,23,42,.08)}

/* Kompaniya: chip ostida ochiladigan kichik panel */
.neo .co-wrap{position:relative;z-index:30}
.neo .co-pop{position:absolute;top:calc(100% + 10px);right:0;width:min(360px,92vw);max-height:78vh;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;
  background:rgba(14,20,36,.97);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:14px;box-shadow:0 24px 60px rgba(0,0,0,.55);animation:pgIn .2s ease both;text-align:left}
.neo .co-pop .co-body{gap:12px}
.neo .co-pop .co-logo.big{width:44px;height:44px;font-size:19px;border-radius:12px}
.neo .co-pop .co-fields{grid-template-columns:1fr;gap:9px}
.neo .co-pop .co-stats{gap:6px}.neo .co-pop .co-stats div{padding:8px 4px}.neo .co-pop .co-stats b{font-size:16px}.neo .co-pop .co-stats span{font-size:10.5px}
.neo .co-pop .co-names input,.neo .co-pop .co-fields input{padding:8px 10px;font-size:13px}
.neo .co-pop .hint{font-size:11px;margin:0}
.neo .co-pop .co-actions .btn{padding:8px 12px;font-size:13px}
.shell.neo.dark .co-pop{background:#171a20}.shell.neo.day .co-pop{background:rgba(255,255,255,.98);border-color:rgba(15,23,42,.12)}
.shell.neo.cyber .co-pop{background:rgba(3,10,38,.97);border-color:rgba(34,229,255,.35);box-shadow:0 0 30px rgba(34,229,255,.2),0 24px 60px rgba(0,0,0,.6)}
.neo .co-pop{width:min(440px,92vw)}.neo .co-pop .co-fields{grid-template-columns:1fr 1fr}
@media(max-width:520px){.neo .co-pop .co-fields{grid-template-columns:1fr}}
`;
