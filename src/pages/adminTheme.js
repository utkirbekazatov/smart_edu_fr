// Admin panel uchun yumshoq "Soft Dark Glass" mavzu. Faqat `.shell.neo` ichida ishlaydi.
export const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap');

body:has(.shell.neo){background-color:#070b14 !important;background-image:none !important}
body:has(.shell.neo) #root{border-inline:none}

.shell.neo{
  --navy:#f1f5f9;--ink:#e2e8f0;--muted:#94a3b8;--line:rgba(255,255,255,.08);--bg:rgba(255,255,255,.03);
  --blue:#38bdf8;--accent:#38bdf8;--violet:#818cf8;--mono:'Inter',system-ui,sans-serif;
  position:relative;height:calc(100vh - 24px);height:calc(100dvh - 24px);min-height:0;margin:12px;border-radius:24px;overflow:hidden;
  background:#090e1a !important;border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 64px rgba(0,0,0,.5);
  font-family:'Inter',system-ui,-apple-system,sans-serif;color:var(--ink)
}

/* --- Yaqqol ko'rinadigan harakatlanuvchi Moving Blur qatlami --- */
.neo .aurora{
  position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;
}
.neo .aurora::before,.neo .aurora::after,.neo .aurora-orb{
  content:'';position:absolute;border-radius:50%;
  filter:blur(95px);-webkit-filter:blur(95px);
  opacity:.65;will-change:transform;
}
.neo .aurora::before{
  width:480px;height:480px;
  background:radial-gradient(circle,rgba(56,189,248,.75) 0%,rgba(14,165,233,.2) 55%,transparent 75%);
  left:-5%;top:-8%;
  animation:floatOrb1 11s ease-in-out infinite alternate;
}
.neo .aurora::after{
  width:520px;height:520px;
  background:radial-gradient(circle,rgba(129,140,248,.7) 0%,rgba(99,102,241,.2) 55%,transparent 75%);
  right:-6%;bottom:-10%;
  animation:floatOrb2 13s ease-in-out infinite alternate;
}
.neo .aurora-orb{
  width:400px;height:400px;
  background:radial-gradient(circle,rgba(45,212,191,.55) 0%,rgba(20,184,166,.12) 60%,transparent 75%);
  left:32%;top:28%;opacity:.5;
  animation:floatOrb3 10s ease-in-out infinite alternate;
}

@keyframes floatOrb1{
  0%{transform:translate(0px,0px) scale(1)}
  50%{transform:translate(160px,90px) scale(1.15)}
  100%{transform:translate(80px,190px) scale(.95)}
}
@keyframes floatOrb2{
  0%{transform:translate(0px,0px) scale(1)}
  50%{transform:translate(-150px,-80px) scale(1.12)}
  100%{transform:translate(-220px,60px) scale(.95)}
}
@keyframes floatOrb3{
  0%{transform:translate(0px,0px) scale(.9)}
  100%{transform:translate(-140px,110px) scale(1.18)}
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

/* --- Shaffof shisha kartochkalar (orqadagi blur o'tib ko'rinishi uchun) --- */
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
`;
