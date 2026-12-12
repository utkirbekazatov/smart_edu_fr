// Admin panel uchun to'q "neo" mavzu. Faqat `.shell.neo` ichida ishlaydi.
// @import qoida birinchi bo'lishi shart, shuning uchun bu CSS asosiy CSS'dan oldin qo'yiladi.
export const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');

body:has(.shell.neo){background-color:#04060c;background-image:radial-gradient(rgba(255,255,255,.13) 1px,transparent 1px);background-size:14px 14px}
body:has(.shell.neo) #root{border-inline:none}

.shell.neo{
  --navy:#eef4ff;--ink:#dce5f6;--muted:#7d8aa5;--line:rgba(255,255,255,.08);--bg:rgba(255,255,255,.04);--blue:#2dd4c4;
  --accent:#2dd4c4;--violet:#8b7cf6;--mono:'Space Mono',ui-monospace,Menlo,Consolas,monospace;
  position:relative;height:calc(100vh - 24px);height:calc(100dvh - 24px);min-height:0;margin:12px;border-radius:20px;overflow:hidden;
  background:#060912;border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 80px rgba(0,0,0,.6);
  font-family:'Space Grotesk',Inter,system-ui,'Segoe UI',sans-serif;color:var(--ink)
}
.neo .aurora{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.neo .aurora::before,.neo .aurora::after{content:'';position:absolute;width:70%;height:80%;border-radius:50%;filter:blur(90px);opacity:.5;animation:auroraA 16s ease-in-out infinite alternate}
.neo .aurora::before{background:radial-gradient(circle,rgba(45,212,196,.55),transparent 65%);left:-10%;top:-15%}
.neo .aurora::after{background:radial-gradient(circle,rgba(139,124,246,.55),transparent 65%);right:-15%;bottom:-25%;animation-name:auroraB;animation-duration:20s}
@keyframes auroraA{to{transform:translate(35%,25%) scale(1.15)}}
@keyframes auroraB{to{transform:translate(-30%,-25%) scale(1.2)}}
@media (prefers-reduced-motion:reduce){.neo .aurora::before,.neo .aurora::after{animation:none}}

.neo .sidebar,.neo .main{position:relative;z-index:1}
.neo .sidebar{background:rgba(8,13,22,.72);backdrop-filter:blur(14px);border-right:1px solid rgba(255,255,255,.08);color:#a8b4cc;width:230px}
.neo .main{background-image:linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px);background-size:44px 44px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.15) transparent}
.neo .brand-logo{background:rgba(45,212,196,.12);border:1px solid rgba(45,212,196,.55);color:var(--accent);box-shadow:0 0 18px rgba(45,212,196,.2)}
.neo .brand b{color:#fff}
.neo .brand span{font-family:var(--mono);font-size:10.5px;color:var(--accent);letter-spacing:.04em}
.neo .sidebar nav button{color:#b4c0d6;border:1px solid transparent;font-size:14px}
.neo .sidebar nav button:hover{background:rgba(255,255,255,.06)}
.neo .sidebar nav button.active{background:rgba(45,212,196,.13);border-color:rgba(45,212,196,.5);color:#fff;box-shadow:0 0 22px rgba(45,212,196,.18),inset 0 0 14px rgba(45,212,196,.06)}
.neo .sidebar nav button.active svg{color:var(--accent)}
.neo .logout{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);color:#d5deee}
.neo .logout:hover{background:rgba(248,113,113,.14);border-color:rgba(248,113,113,.4);color:#fecaca}

.neo .topbar{background:rgba(8,13,22,.7);backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,.08);padding:12px 24px}
.neo .search{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:10px;color:var(--muted);max-width:none}
.neo .search input{color:var(--ink)}
.neo .search input::placeholder{color:var(--muted)}
.neo .sys-pill{margin-left:auto;display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:10.5px;letter-spacing:.06em;color:#cfe;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);padding:7px 12px;border-radius:8px;white-space:nowrap}
.neo .sys-pill i{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 9px #34d399}
.neo .sys-pill.wait i{background:#f5b73b;box-shadow:0 0 9px #f5b73b;animation:blink 1s infinite}
.neo .sys-pill.err{color:#fecaca}.neo .sys-pill.err i{background:#f87171;box-shadow:0 0 9px #f87171}
@keyframes blink{50%{opacity:.25}}
.neo .avatar{background:rgba(45,212,196,.12);color:var(--accent);border:1px solid rgba(45,212,196,.4)}
.neo .avatar.lg{background:rgba(45,212,196,.14);color:var(--accent);border:1px solid rgba(45,212,196,.55)}
.neo .profile{margin-left:0}
.neo .profile b{color:#fff;font-size:13px}.neo .profile span:not(.avatar){font-size:11px}

.neo .content{padding:26px 28px 40px;position:relative}
.neo .page-head h1{color:#fff;font-size:30px;font-weight:700;letter-spacing:-.01em}
.neo .page-head p{color:#9aa7c2}
.neo .date-pill{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);color:#cdd8ec;border-radius:10px;font-family:var(--mono);font-size:12px;padding:9px 14px}
.neo .date-pill svg{color:var(--accent)}

.neo .card{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);border-radius:14px;backdrop-filter:blur(10px);box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.neo .card-head h3{font-size:15px;color:#fff}
.neo .mono-sub{display:block;font-family:var(--mono);font-size:10px;color:var(--muted);letter-spacing:.06em;margin-top:6px;font-weight:400}
.neo .tag{font-family:var(--mono);font-size:10px;letter-spacing:.08em;color:var(--accent)}
.neo .stat{position:relative;padding:18px 18px 10px}
.neo .stat-code{position:absolute;top:16px;right:16px;font-family:var(--mono);font-size:10px;letter-spacing:.06em}
.neo .stat-icon{width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.08)}
.neo .stat-value{font-family:var(--mono);font-weight:700;font-size:30px;color:#fff;line-height:1}
.neo .stat-label{font-size:12.5px;color:#aab6cd;margin-top:6px}
.neo .legend{font-size:12px;color:#aab6cd}
.neo .chart-svg text{font-family:var(--mono)}

.neo .quick button{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);color:#e3ebf9;border-radius:12px;font-size:12.5px;text-align:center}
.neo .quick button:hover{border-color:rgba(45,212,196,.6);box-shadow:0 0 22px rgba(45,212,196,.14);transform:translateY(-2px)}
.neo .quick button span{border:1px solid rgba(255,255,255,.08)}

.neo .activity{gap:12px 14px}
.neo .activity li{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:12px 14px}
.neo .activity b{color:#f1f5ff;font-size:13px}
.neo .activity span{font-family:var(--mono);font-size:11px;color:#8f9bb5}
.neo .activity time{font-family:var(--mono);font-size:11px;color:#98a5bf;font-weight:400}

.neo .rank li{border-bottom:1px solid rgba(255,255,255,.07)}
.neo .rank b{color:#f1f5ff}.neo .rank div span{color:#8f9bb5;font-family:var(--mono);font-size:11px}
.neo .rank em{background:rgba(45,212,196,.12);color:var(--accent);border:1px solid rgba(45,212,196,.3);font-family:var(--mono);font-size:11px}
.neo .donut-legend li{color:#cdd8ec}.neo .donut-legend b{color:#fff;font-family:var(--mono)}
.neo .link{color:var(--accent);font-family:var(--mono);font-size:11px;letter-spacing:.04em}
.neo .empty{color:#8390ab}

.neo th{color:#8390ab;font-family:var(--mono);font-size:10.5px;border-bottom:1px solid rgba(255,255,255,.09)}
.neo td{border-bottom:1px solid rgba(255,255,255,.06);color:#dbe4f5}
.neo tbody tr:hover td{background:rgba(255,255,255,.025)}
.neo td b,.neo .person{color:#fff}
.neo .muted{color:#8f9bb5}
.neo .chip{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);color:#dbe4f5;font-family:var(--mono);font-size:11.5px}
.neo .icon-btn{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);color:#9fb0cc}
.neo .icon-btn:hover{background:rgba(255,255,255,.1);color:#fff}
.neo .icon-btn.warn:hover{background:rgba(245,183,59,.15);border-color:rgba(245,183,59,.5);color:#f5b73b}
.neo .icon-btn.danger:hover{background:rgba(248,113,113,.15);border-color:rgba(248,113,113,.5);color:#f87171}
.neo .btn.primary{background:var(--accent);color:#04201d;box-shadow:0 0 24px rgba(45,212,196,.35);font-weight:700}
.neo .btn.primary:hover{background:#5eead4}

.neo .form label{color:#cdd8ec;font-size:12px;font-family:var(--mono);letter-spacing:.03em}
.neo .form input,.neo .form select{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);color:#fff;font-family:'Space Grotesk',inherit}
.neo .form select option{background:#0b1220;color:#fff}
.neo .form input:focus,.neo .form select:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(45,212,196,.16)}
.neo .hint{color:#8390ab}
.neo .modal-bg{background:rgba(2,4,10,.7);backdrop-filter:blur(4px)}
.neo .modal{background:#0b1220;border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 80px rgba(0,0,0,.7)}
.neo .modal-head h3{color:#fff}
.neo .banner{background:rgba(248,113,113,.1);border-color:rgba(248,113,113,.4);color:#fecaca}
.neo .banner button{background:#f87171;color:#2a0707}
.neo .loading{color:#8f9bb5}.neo .spinner{border-color:rgba(255,255,255,.12);border-top-color:var(--accent)}
.neo .toast.ok{background:#0e5f56;border:1px solid var(--accent)}.neo .toast.err{background:#7f1d1d;border:1px solid #f87171}

.neo .clickable{cursor:pointer}
.neo .stat.clickable:hover{border-color:rgba(45,212,196,.55);box-shadow:0 0 26px rgba(45,212,196,.14);transform:translateY(-2px)}
.neo .stat.clickable{transition:.18s}
.neo .stat.clickable:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.neo .activity li.clickable:hover,.neo .rank li.clickable:hover{border-color:rgba(45,212,196,.45);background:rgba(45,212,196,.06)}
.neo .rank li.clickable:hover{background:rgba(255,255,255,.04)}
.neo .donut-legend li.clickable{padding:4px 6px;margin:-4px -6px;border-radius:8px}
.neo .donut-legend li.clickable:hover{background:rgba(255,255,255,.06)}
.neo .profile.clickable:hover b{color:var(--accent)}
.neo button.sys-pill{cursor:pointer}.neo button.sys-pill:hover{border-color:rgba(45,212,196,.5)}
.neo .nav-count{margin-left:auto;font-style:normal;font-family:var(--mono);font-size:10.5px;background:rgba(255,255,255,.08);padding:2px 8px;border-radius:10px;color:#9fb0cc}
.neo .sidebar nav button.active .nav-count{background:rgba(45,212,196,.2);color:var(--accent)}
.neo .linkish{background:none;border:none;padding:0;color:inherit;font:inherit;cursor:pointer;text-align:left}
.neo .linkish:hover{color:var(--accent);text-decoration:underline}
.neo .search{position:relative}
.neo .search-clear{background:none;border:none;color:var(--muted);cursor:pointer;display:grid;place-items:center;padding:4px}
.neo .search-clear:hover{color:#fff}
.neo .search-pop{position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:40;background:#0b1220;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:8px;box-shadow:0 24px 60px rgba(0,0,0,.65);max-height:60vh;overflow:auto}
.neo .sp-title{display:flex;align-items:center;gap:7px;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:8px 10px 4px}
.neo .sp-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;background:none;border:none;color:#e6edf8;padding:9px 10px;border-radius:8px;cursor:pointer;text-align:left;font-family:inherit;font-size:13.5px}
.neo .sp-item:hover{background:rgba(45,212,196,.1)}
.neo .sp-item span{font-family:var(--mono);font-size:11px;color:var(--muted)}
.neo .sp-empty{padding:16px;text-align:center;color:var(--muted);font-size:13px}
.neo .need{background:rgba(245,183,59,.08);border:1px solid rgba(245,183,59,.35);border-radius:12px;padding:14px;color:#f5d58a;font-size:13px;display:grid;gap:10px}
.neo .need-row{display:flex;gap:10px;flex-wrap:wrap}
.neo .btn.ghost{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#fff;padding:8px 14px;font-size:13px}
.neo .btn.ghost:hover{border-color:var(--accent);color:var(--accent)}
.neo .btn.primary:disabled{opacity:.4;box-shadow:none;cursor:not-allowed}

@media(max-width:820px){
  .shell.neo{margin:0;border-radius:0;height:100vh;height:100dvh;border:none}
  .neo .sidebar{position:fixed;height:100%}
  .neo .topbar{padding:10px 14px}.neo .content{padding:20px 14px 32px}
  .neo .sys-pill{display:none}
  .neo .profile{margin-left:auto}
}
`;
