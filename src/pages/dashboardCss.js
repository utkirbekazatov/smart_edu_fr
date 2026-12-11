export const BASE_CSS = `
.shell{--navy:#0f1b3d;--blue:#2563eb;--bg:#f3f5fb;--line:#e8ecf4;--muted:#7b8499;--ink:#18203a;
  display:flex;min-height:100vh;background:var(--bg);color:var(--ink);font-family:Inter,system-ui,'Segoe UI',Roboto,sans-serif;font-size:14px;letter-spacing:0;text-align:left}
.shell *{box-sizing:border-box}
.shell button{font-family:inherit;cursor:pointer}
.sidebar{width:250px;background:var(--navy);color:#c7d0ea;display:flex;flex-direction:column;padding:22px 14px;position:sticky;top:0;height:100vh;flex-shrink:0;z-index:50}
.brand{display:flex;align-items:center;gap:12px;padding:0 8px 26px}
.brand-logo{width:42px;height:42px;border-radius:12px;background:var(--blue);display:grid;place-items:center;color:#fff}
.brand b{display:block;color:#fff;font-size:18px}.brand span{font-size:12px;color:#8e9bc4}
.sidebar nav{display:flex;flex-direction:column;gap:4px;flex:1}
.sidebar nav button{display:flex;align-items:center;gap:13px;background:none;border:none;color:#c7d0ea;padding:13px 14px;border-radius:12px;font-size:15px;font-weight:500;text-align:left;transition:.15s}
.sidebar nav button:hover{background:rgba(255,255,255,.07)}
.sidebar nav button.active{background:var(--blue);color:#fff;box-shadow:0 6px 16px rgba(37,99,235,.35)}
.logout{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.06);border:none;color:#ffb4b4;padding:13px 14px;border-radius:12px;font-size:14px;font-weight:600}
.logout:hover{background:rgba(239,68,68,.18)}
.main{flex:1;min-width:0;display:flex;flex-direction:column}
.topbar{display:flex;align-items:center;gap:18px;background:#fff;border-bottom:1px solid var(--line);padding:14px 30px;position:sticky;top:0;z-index:20}
.menu-btn{display:none;background:none;border:none;color:var(--ink)}
.search{flex:1;max-width:520px;display:flex;align-items:center;gap:10px;background:var(--bg);border-radius:12px;padding:0 14px;color:var(--muted)}
.search input{flex:1;border:none;background:none;outline:none;padding:12px 0;font-size:14px;color:var(--ink)}
.profile{margin-left:auto;display:flex;align-items:center;gap:11px}
.profile b{display:block;font-size:14px}.profile span:not(.avatar){font-size:12px;color:var(--muted)}
.avatar{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#e8f0ff;color:var(--blue);font-weight:700;font-size:12px;flex-shrink:0}
.avatar.lg{width:42px;height:42px;font-size:14px;background:var(--navy);color:#fff}
.content{padding:28px 30px 40px;max-width:1400px;width:100%}
.page-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:22px;flex-wrap:wrap}
.page-head h1{margin:0;font-size:26px;font-weight:700;color:var(--navy)}
.page-head p{margin:4px 0 0;color:var(--muted)}
.date-pill{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 16px;font-weight:500}
.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px;box-shadow:0 1px 2px rgba(15,27,61,.03)}
.card.narrow{max-width:480px}
.card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;gap:10px;flex-wrap:wrap}
.card-head h3{margin:0;font-size:16px;font-weight:700;color:var(--navy);display:flex;align-items:center;gap:8px}
.grid-4{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-bottom:18px}
.grid-main{display:grid;grid-template-columns:1.6fr 1fr;gap:18px;margin-bottom:18px}
.grid-main>.card:nth-child(3){grid-column:1/-1}
.grid-3{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.stat{padding:20px 20px 12px}
.stat-top{display:flex;align-items:center;gap:14px}
.stat-icon{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;flex-shrink:0}
.stat-value{font-size:24px;font-weight:700;color:var(--navy);line-height:1.15}
.stat-label{color:var(--muted);margin-top:2px}
.spark{width:100%;height:42px;margin-top:10px;display:block}
.chart-svg{width:100%;height:auto;display:block}
.legend{display:flex;gap:16px;color:var(--muted);font-size:13px}
.legend span{display:flex;align-items:center;gap:6px}.legend i,.donut-legend i,.activity i{width:10px;height:10px;border-radius:50%;display:inline-block;flex-shrink:0}
.quick{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.quick button{display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px 10px;background:#fafbfe;border:1px solid var(--line);border-radius:14px;font-weight:600;font-size:13px;color:var(--ink);transition:.15s}
.quick button:hover{border-color:var(--blue);transform:translateY(-2px);box-shadow:0 6px 16px rgba(37,99,235,.1)}
.quick button span{width:46px;height:46px;border-radius:14px;display:grid;place-items:center}
.activity,.rank,.donut-legend{list-style:none;margin:0;padding:0}
.activity{display:grid;grid-template-columns:1fr 1fr;gap:4px 28px}
.activity li{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)}
.activity li div{flex:1;min-width:0}.activity b{display:block;font-weight:600}.activity span{color:var(--muted);font-size:13px}
.activity time{color:var(--muted);font-size:12px;white-space:nowrap}
.donut-row{display:flex;align-items:center;gap:26px;flex-wrap:wrap}
.donut{width:160px;height:160px;flex-shrink:0}
.donut-legend{flex:1;min-width:140px;display:grid;gap:11px}
.donut-legend li{display:flex;align-items:center;gap:10px}.donut-legend b{margin-left:auto}
.rank li{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}
.rank li:last-child{border:none}.rank li div{flex:1;min-width:0}.rank b{display:block;font-weight:600}.rank div span{color:var(--muted);font-size:12px}
.rank-no{width:18px;color:var(--muted);font-weight:600}
.rank em{font-style:normal;background:#e3f8ef;color:#0b8a5f;padding:4px 11px;border-radius:20px;font-weight:600;font-size:12px}
.link{background:none;border:none;color:var(--blue);font-weight:600;font-size:13px}
.table-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse}
th{text-align:left;color:var(--muted);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.04em;padding:10px 14px;border-bottom:1px solid var(--line);white-space:nowrap}
td{padding:14px;border-bottom:1px solid var(--line)}
tr:last-child td{border-bottom:none}
.right{text-align:right!important;white-space:nowrap}.muted{color:var(--muted)}
.person{display:flex;align-items:center;gap:12px;font-weight:600}
.chip{display:inline-flex;align-items:center;gap:6px;background:var(--bg);padding:5px 11px;border-radius:20px;color:var(--ink)}
.icon-btn{width:34px;height:34px;border-radius:9px;border:1px solid var(--line);background:#fff;color:var(--muted);display:inline-grid;place-items:center;margin-left:6px;transition:.15s}
.icon-btn.warn:hover{background:#fff6dd;color:#b7791f;border-color:#f5d78a}
.icon-btn.danger:hover{background:#ffeaea;color:#d92d2d;border-color:#f5b5b5}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:none;border-radius:12px;padding:12px 20px;font-weight:600;font-size:14px}
.btn.primary{background:var(--blue);color:#fff;box-shadow:0 6px 14px rgba(37,99,235,.28)}
.btn.primary:hover{background:#1d4fd8}.btn:disabled{opacity:.6;cursor:wait}
.empty{text-align:center;color:var(--muted);padding:26px 10px}
.loading{display:flex;flex-direction:column;align-items:center;gap:14px;padding:90px 0;color:var(--muted);text-align:center}
.spinner{width:34px;height:34px;border:3px solid var(--line);border-top-color:var(--blue);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.banner{display:flex;align-items:center;gap:10px;background:#fff1f1;border:1px solid #f5b5b5;color:#b42318;padding:12px 16px;border-radius:12px;margin-bottom:18px;flex-wrap:wrap}
.banner button{margin-left:auto;background:#b42318;color:#fff;border:none;border-radius:8px;padding:7px 14px;font-weight:600}
.form{display:grid;gap:14px}
.form label{display:grid;gap:6px;font-weight:600;font-size:13px;color:var(--navy)}
.form input,.form select{width:100%;border:1px solid #d9dfec;border-radius:10px;padding:12px 14px;font-size:14px;background:#fff;color:var(--ink);outline:none;font-family:inherit}
.form input:focus,.form select:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.12)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.hint{margin:0;color:var(--muted);font-size:12px}
.modal-bg{position:fixed;inset:0;background:rgba(15,27,61,.5);display:grid;place-items:center;padding:16px;z-index:100}
.modal{background:#fff;border-radius:20px;padding:24px;width:100%;max-width:520px;max-height:92vh;overflow:auto}
.modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.modal-head h3{margin:0;font-size:19px;color:var(--navy)}
.toast{position:fixed;right:22px;bottom:22px;display:flex;align-items:center;gap:10px;padding:13px 18px;border-radius:12px;color:#fff;font-weight:600;z-index:200;box-shadow:0 10px 30px rgba(0,0,0,.2)}
.toast.ok{background:#0b8a5f}.toast.err{background:#d92d2d}
.backdrop{display:none}
@media(max-width:1100px){.grid-4{grid-template-columns:1fr 1fr}.grid-main{grid-template-columns:1fr}.grid-3{grid-template-columns:1fr}.activity{grid-template-columns:1fr}}
@media(max-width:820px){
 .sidebar{position:fixed;left:0;top:0;transform:translateX(-100%);transition:.25s}
 .sidebar.open{transform:none}
 .backdrop{display:block;position:fixed;inset:0;background:rgba(15,27,61,.5);z-index:40}
 .menu-btn{display:block}
 .topbar{padding:12px 16px;gap:12px}.content{padding:20px 16px 32px}
 .profile div{display:none}
}
@media(max-width:560px){.grid-4{grid-template-columns:1fr}.two{grid-template-columns:1fr}.quick{grid-template-columns:1fr 1fr}.page-head h1{font-size:22px}}
`;
