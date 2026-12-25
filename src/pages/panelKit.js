// O'qituvchi va o'quvchi panellari uchun umumiy yordamchilar va uslublar
// 1 = Dushanba ... 6 = Shanba, 0 = Yakshanba (JS getDay bilan bir xil)
export const WEEK = [
    { d: 1, short: 'Du', name: 'Dushanba' }, { d: 2, short: 'Se', name: 'Seshanba' },
    { d: 3, short: 'Ch', name: 'Chorshanba' }, { d: 4, short: 'Pa', name: 'Payshanba' },
    { d: 5, short: 'Ju', name: 'Juma' }, { d: 6, short: 'Sh', name: 'Shanba' },
];
export const DAY_NAME = { 0: 'Yakshanba', 1: 'Dushanba', 2: 'Seshanba', 3: 'Chorshanba', 4: 'Payshanba', 5: 'Juma', 6: 'Shanba' };
export const COLORS = ['#6d83f2', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#22d3ee'];
export const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
export const hhmm = (t) => String(t || '').slice(0, 5);
export const toMin = (t) => { const [h, m] = hhmm(t).split(':').map(Number); return (h || 0) * 60 + (m || 0); };
export const fmtMin = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} soat ${r} daqiqa` : `${h} soat`) : `${r} daqiqa`; };
export const endTime = (t, add) => { const e = toMin(t) + add; return `${String(Math.floor(e / 60) % 24).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`; };

// "Toq" -> Du/Ch/Ju, "Juft" -> Se/Pa/Sh, kun nomlari yozilgan bo'lsa ham tushunadi
export function parseDays(text = '') {
    const t = text.toLowerCase();
    const set = new Set();
    if (/toq/.test(t)) [1, 3, 5].forEach(x => set.add(x));
    if (/juft/.test(t)) [2, 4, 6].forEach(x => set.add(x));
    if (/har\s*kun|kunda/.test(t)) [1, 2, 3, 4, 5, 6].forEach(x => set.add(x));
    const names = { du: 1, dush: 1, se: 2, sesh: 2, ch: 3, chor: 3, pa: 4, pay: 4, ju: 5, jum: 5, sh: 6, shan: 6, ya: 0, yak: 0 };
    t.split(/[^a-z']+/).forEach(w => {
        if (!w) return;
        if (w in names) { set.add(names[w]); return; }
        const k = Object.keys(names).find(x => x.length >= 3 && w.startsWith(x));
        if (k) set.add(names[k]);
    });
    return [...set];
}
export const greeting = (h) => (h < 5 ? 'Xayrli tun' : h < 12 ? 'Xayrli tong' : h < 18 ? 'Xayrli kun' : 'Xayrli kech');


export const EXTRA_CSS = `.profile-card{display:flex !important;align-items:center;gap:22px}.profile-card h3{margin:0 0 2px;font-size:22px}.profile-card p{margin:0;color:var(--t-text2)}
.profile-card .meta{display:flex;gap:10px 22px;flex-wrap:wrap;margin-top:12px;color:var(--t-text2);font-size:13.5px}.profile-card .meta span{display:inline-flex;align-items:center;gap:6px}
.avatar.xl{width:76px;height:76px;font-size:26px;flex:none}

.tn-hero{display:flex;align-items:center;gap:18px;padding:20px 24px;border-radius:20px;margin-bottom:18px;color:var(--t-ink,#fff);background:linear-gradient(135deg,var(--t-accent),color-mix(in srgb,var(--t-accent) 55%,#8b5cf6));box-shadow:0 14px 34px color-mix(in srgb,var(--t-accent) 32%,transparent)}
.tn-hero.idle{background:var(--t-surf);color:var(--t-text);box-shadow:none;border:1px solid var(--t-line)}
.tn-hero.live{animation:tnPulse 2.4s ease-in-out infinite}
@keyframes tnPulse{0%,100%{box-shadow:0 14px 34px color-mix(in srgb,var(--t-accent) 32%,transparent)}50%{box-shadow:0 14px 44px color-mix(in srgb,var(--t-accent) 55%,transparent)}}
.tn-ic{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;background:rgba(255,255,255,.2)}
.tn-main{flex:1;display:grid;gap:2px;min-width:0}.tn-main small{opacity:.85;font-size:12.5px;text-transform:uppercase;letter-spacing:.07em}
.tn-main b{font-size:21px}.tn-main span{opacity:.85;font-size:13.5px}
.tn-time{text-align:right;display:grid;gap:2px}.tn-time time{font-size:34px;font-weight:700;line-height:1}.tn-time em{font-style:normal;font-size:13px;opacity:.9}
.tn-week{margin-bottom:18px}
.acct>div,.am-head>div{min-width:0;flex:1}.acct b,.am-head b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stat-link{cursor:pointer;text-align:left;font:inherit;color:inherit;width:100%}
.wk{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}
.wk-day{display:grid;gap:3px;justify-items:center;padding:12px 6px;border-radius:14px;border:1px solid var(--t-line);background:var(--t-surf2);color:var(--t-text);cursor:pointer;font:inherit;transition:transform .2s,border-color .2s}
.wk-day:hover{transform:translateY(-2px);border-color:var(--t-line2)}
.wk-day b{font-size:15px}.wk-day span{font-size:11.5px;color:var(--t-text2)}
.wk-day i{display:flex;gap:3px;height:6px}.wk-day u{width:6px;height:6px;border-radius:50%;background:var(--t-accent)}
.wk-day.today{border-color:var(--t-accent);background:color-mix(in srgb,var(--t-accent) 14%,var(--t-surf2))}
.tl{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.tl li{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:var(--t-surf2);border:1px solid var(--t-line)}
.tl li.done{opacity:.55}.tl li.live{border-color:var(--t-accent)}
.tl-dot{width:10px;height:10px;border-radius:50%;flex:none}
.tl-body{flex:1;display:grid;gap:2px;min-width:0}.tl-body b{font-size:15px}.tl-body span{font-size:12.5px;color:var(--t-text2)}
.tl-bar{height:5px;border-radius:99px;background:var(--t-line);margin-top:6px;overflow:hidden}.tl-bar i{display:block;height:100%;background:var(--t-accent);border-radius:99px;transition:width .6s}
.tl-side{display:grid;gap:4px;justify-items:end}.tl-side time{display:flex;align-items:center;gap:5px;font-weight:600;font-size:13.5px}
.st{font-style:normal;font-size:11px;font-weight:700;padding:2px 9px;border-radius:99px;text-decoration:none}
.st.done{background:var(--t-line);color:var(--t-text3)}.st.live{background:var(--t-accent);color:var(--t-ink,#fff)}.st.wait{background:color-mix(in srgb,var(--t-warn) 20%,transparent);color:var(--t-warn)}
.fchips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.fchips button{padding:7px 14px;border-radius:99px;border:1px solid var(--t-line2);background:transparent;color:var(--t-text2);cursor:pointer;font:inherit;font-size:13px}
.fchips button.on{background:var(--t-accent);color:var(--t-ink,#fff);border-color:var(--t-accent)}
.gcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.gcard{display:grid;gap:14px;border-top:3px solid var(--gc)}
.gc-top{display:flex;gap:12px;align-items:center}.gc-top div{display:grid}.gc-top b{font-size:16px}.gc-top span:not(.avatar){font-size:12.5px;color:var(--t-text2)}
.gc-days{display:flex;gap:6px}.gc-days i{flex:1;text-align:center;font-style:normal;font-size:11.5px;padding:5px 0;border-radius:8px;background:var(--t-surf2);color:var(--t-text3)}
.gc-days i.on{background:var(--gc);color:#10131a;font-weight:700}
.gc-foot{display:flex;gap:8px;flex-wrap:wrap}
.tt{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
.tt-col{background:var(--t-surf);border:1px solid var(--t-line);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px;min-height:240px}
.tt-col.today{border-color:var(--t-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--t-accent) 18%,transparent)}
.tt-head{display:flex;flex-direction:column;padding-bottom:8px;border-bottom:1px solid var(--t-line)}
.tt-head b{font-size:16px}.tt-head span{font-size:12px;color:var(--t-text2)}
.tt-item{border-left:4px solid;border-radius:10px;padding:9px 11px;display:flex;flex-direction:column;gap:2px}
.tt-item.done{opacity:.5}.tt-item b{font-size:14.5px}.tt-item b small{font-weight:400;opacity:.65}.tt-item span{font-weight:600}.tt-item em{font-style:normal;font-size:12px;color:var(--t-text2)}
.tt-item u{align-self:flex-start;margin-top:4px}
.tt-none{color:var(--t-text3);text-align:center;padding:24px 0;font-size:13px}
@media(max-width:1100px){.tt{grid-template-columns:repeat(3,1fr)}.wk{grid-template-columns:repeat(3,1fr)}}
@media(max-width:560px){.tt,.wk{grid-template-columns:1fr 1fr}.tn-time time{font-size:24px}.tn-hero{flex-wrap:wrap}}
`;
