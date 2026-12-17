import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';
import {
    LayoutDashboard, Layers, CalendarDays, Settings, LogOut, Search, Menu, Clock,
    BookOpen, CalendarCheck, CheckCircle2, AlertCircle, Lock, PlayCircle, Palette, X, Check,
    Eye, EyeOff, Download, Sparkles, ChevronRight, User as UserIcon, Building2
} from 'lucide-react';
import { BASE_CSS } from './dashboardCss';
import { THEME_CSS } from './adminTheme';
import { THEMES_CSS } from './themeTokens';
import { readCachedCompany, cacheCompany, fetchCompany, inkFor } from './company';
import { BASIC_THEMES, readThemeChoice, saveThemeChoice } from './themeList';

const API = 'https://smart-edu-backend-vdcl.onrender.com/api';

const MENU = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'groups', label: 'Guruhlarim', icon: Layers },
    { id: 'timetable', label: 'Dars jadvali', icon: CalendarDays },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
];

// 1 = Dushanba ... 6 = Shanba, 0 = Yakshanba (JS getDay bilan bir xil)
const WEEK = [
    { d: 1, short: 'Du', name: 'Dushanba' }, { d: 2, short: 'Se', name: 'Seshanba' },
    { d: 3, short: 'Ch', name: 'Chorshanba' }, { d: 4, short: 'Pa', name: 'Payshanba' },
    { d: 5, short: 'Ju', name: 'Juma' }, { d: 6, short: 'Sh', name: 'Shanba' },
];
const DAY_NAME = { 0: 'Yakshanba', 1: 'Dushanba', 2: 'Seshanba', 3: 'Chorshanba', 4: 'Payshanba', 5: 'Juma', 6: 'Shanba' };
const COLORS = ['#6d83f2', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#22d3ee'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
const hhmm = (t) => String(t || '').slice(0, 5);
const toMin = (t) => { const [h, m] = hhmm(t).split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const fmtMin = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} soat ${r} daqiqa` : `${h} soat`) : `${r} daqiqa`; };

// "Toq" -> Du/Ch/Ju, "Juft" -> Se/Pa/Sh, kun nomlari yozilgan bo'lsa ham tushunadi
function parseDays(text = '') {
    const t = text.toLowerCase();
    const set = new Set();
    if (/toq/.test(t)) [1, 3, 5].forEach(x => set.add(x));
    if (/juft/.test(t)) [2, 4, 6].forEach(x => set.add(x));
    if (/har\s*kun|kunda/.test(t)) [1, 2, 3, 4, 5, 6].forEach(x => set.add(x));
    const names = { du: 1, dush: 1, se: 2, sesh: 2, ch: 3, chor: 3, pa: 4, pay: 4, ju: 5, jum: 5, sh: 6, shan: 6 };
    t.split(/[^a-z']+/).forEach(w => {
        if (!w) return;
        if (names[w]) { set.add(names[w]); return; }
        const k = Object.keys(names).find(x => x.length >= 3 && w.startsWith(x));
        if (k) set.add(names[k]);
    });
    return [...set];
}

function greeting(h) {
    if (h < 5) return 'Xayrli tun';
    if (h < 12) return 'Xayrli tong';
    if (h < 18) return 'Xayrli kun';
    return 'Xayrli kech';
}

function TeacherDashboard() {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [page, setPage] = useState('dashboard');
    const [query, setQuery] = useState('');
    const [courseFilter, setCourseFilter] = useState('all');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [toast, setToast] = useState(null);
    const [busy, setBusy] = useState(false);
    const [pw, setPw] = useState({ old_password: '', new_password: '' });
    const [pwConfirm, setPwConfirm] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [now, setNow] = useState(() => new Date());
    const [themeOpen, setThemeOpen] = useState(false);
    const [preview, setPreview] = useState(null);
    const [theme, setTheme] = useState(readThemeChoice);
    const [sysDark, setSysDark] = useState(() => { try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch { return true; } });
    const [company, setCompany] = useState(readCachedCompany);
    const searchRef = useRef(null);

    const token = localStorage.getItem('token');
    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    let me = {};
    try { me = JSON.parse(localStorage.getItem('user') || '{}') || {}; } catch { /* ignore */ }
    const teacherName = me.name || 'Ustoz';
    let lessonMin = 90;
    try { lessonMin = Number(JSON.parse(localStorage.getItem('admin_prefs') || '{}').lessonMin) || 90; } catch { /* ignore */ }

    const notify = (text, type = 'ok') => { setToast({ text, type }); setTimeout(() => setToast(null), 3500); };

    const fetchData = useCallback(async () => {
        try {
            const res = await axios.get(`${API}/groups`, { headers });
            setGroups(Array.isArray(res.data) ? res.data : []);
            setLoadError('');
        } catch (error) {
            setLoadError(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    }, [headers]);

    useEffect(() => { fetchData(); }, [fetchData]);
    useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
    useEffect(() => {
        let alive = true;
        fetchCompany(API).then(c => { if (alive) { setCompany(c); cacheCompany(c); } }).catch(() => {});
        return () => { alive = false; };
    }, []);
    useEffect(() => {
        let mq;
        try { mq = window.matchMedia('(prefers-color-scheme: dark)'); } catch { return undefined; }
        const on = (e) => setSysDark(e.matches);
        mq.addEventListener?.('change', on);
        return () => mq.removeEventListener?.('change', on);
    }, []);
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') { setThemeOpen(false); setPreview(null); }
            const tag = (e.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
            if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    // Mavzu: o'qituvchi tanlagan, bo'lmasa kompaniya standarti
    const pick = (id) => (BASIC_THEMES.some(t => t.id === id) ? id : 'auto');
    const themeId = pick(theme || company.default_theme || 'auto');
    const shown = preview || themeId;
    const resolved = shown === 'auto' ? (sysDark ? 'dark' : 'light') : shown;
    const applyTheme = (id) => { setTheme(id); saveThemeChoice(id); setPreview(null); };
    const brand = /^#[0-9a-fA-F]{6}$/.test(company.brand_color || '') ? company.brand_color : null;
    const accentStyle = brand ? { '--t-accent': brand, '--t-ink': inkFor(brand) } : {};

    const changePassword = async (e) => {
        e.preventDefault();
        if (pw.new_password !== pwConfirm) { notify('Yangi parollar mos kelmayapti', 'err'); return; }
        setBusy(true);
        try {
            await axios.post(`${API}/user/change-password`, pw, { headers });
            notify("Parol o'zgardi, qaytadan kiring");
            ['token', 'role', 'user'].forEach(k => localStorage.removeItem(k));
            setTimeout(() => window.location.replace('/login'), 1200);
        } catch (err) {
            notify(err.response?.data?.message || "Parolni o'zgartirib bo'lmadi", 'err');
        } finally { setBusy(false); }
    };
    const logout = () => { ['token', 'role', 'user'].forEach(k => localStorage.removeItem(k)); window.location.replace('/'); };

    // Faqat shu o'qituvchining guruhlari
    const mine = useMemo(() => groups.filter(g => String(g.teacher_id) === String(me.id)), [groups, me.id]);
    const lessons = useMemo(() => mine.flatMap((g, gi) =>
        parseDays(g.days).map(d => ({ day: d, group: g, color: COLORS[gi % COLORS.length] }))
    ), [mine]);

    const todayNo = now.getDay();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const todayLessons = lessons.filter(l => l.day === todayNo).sort((a, b) => toMin(a.group.start_time) - toMin(b.group.start_time));
    const stateOf = (l) => {
        const s = toMin(l.group.start_time), e = s + lessonMin;
        if (nowMin >= e) return { k: 'done', label: "O'tdi" };
        if (nowMin >= s) return { k: 'live', label: 'Hozir', pct: Math.min(100, Math.round(((nowMin - s) / lessonMin) * 100)) };
        return { k: 'wait', label: 'Kutilmoqda' };
    };
    const courseCount = new Set(mine.map(g => g.course_id)).size;
    const doneToday = todayLessons.filter(l => stateOf(l).k === 'done').length;

    // Eng yaqin dars (bugun tugamagan yoki keyingi 7 kun ichida)
    const upcoming = useMemo(() => {
        let best = null;
        for (let off = 0; off < 8; off++) {
            const day = (todayNo + off) % 7;
            lessons.filter(l => l.day === day).forEach(l => {
                const s = toMin(l.group.start_time);
                const minsFromNow = off * 1440 + s - nowMin;
                if (minsFromNow + lessonMin <= 0) return;
                if (!best || minsFromNow < best.minsFromNow) best = { l, minsFromNow, off, day };
            });
            if (best) break;
        }
        return best;
    }, [lessons, todayNo, nowMin, lessonMin]);

    const upText = (u) => {
        if (!u) return '';
        if (u.minsFromNow <= 0) return 'Hozir davom etmoqda';
        if (u.off === 0) return `${fmtMin(u.minsFromNow)}dan so'ng`.replace('daqiqadan', 'daqiqadan').replace('soatdan', 'soatdan');
        if (u.off === 1) return `Ertaga, ${hhmm(u.l.group.start_time)}`;
        return `${DAY_NAME[u.day]}, ${hhmm(u.l.group.start_time)}`;
    };

    const q = query.trim().toLowerCase();
    const courses = [...new Map(mine.filter(g => g.course).map(g => [g.course_id, g.course.name])).entries()];
    const fGroups = mine.filter(g =>
        (courseFilter === 'all' || String(g.course_id) === String(courseFilter)) &&
        (!q || [g.name, g.course?.name, g.days].some(v => String(v ?? '').toLowerCase().includes(q))));

    const dateText = `${now.getDate()}-${MONTHS[now.getMonth()]}, ${now.getFullYear()}`;

    const exportCsv = () => {
        const rows = [['Guruh', 'Kurs', 'Kunlar', 'Boshlanish'], ...mine.map(g => [g.name, g.course?.name || '', g.days, hhmm(g.start_time)])];
        const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        a.download = 'guruhlarim.csv'; a.click(); URL.revokeObjectURL(a.href);
    };

    const pv = pw.new_password;
    const score = [pv.length >= 6, /[A-Z]/.test(pv) && /[a-z]/.test(pv), /\d/.test(pv), /[^A-Za-z0-9]/.test(pv)].filter(Boolean).length;
    const scoreTxt = !pv ? '—' : ['Juda kuchsiz', 'Kuchsiz', "O'rtacha", 'Yaxshi', 'Kuchli'][score];

    const Empty = ({ text }) => <div className="empty">{text}</div>;
    const PageHead = ({ title, sub, action }) => (
        <div className="page-head"><div><h1>{title}</h1><p>{sub}</p></div>{action}</div>
    );
    const Stat = ({ icon: Icon, tint, color, label, value }) => (
        <div className="card stat">
            <div className="stat-top">
                <div className="stat-icon" style={{ background: tint, color }}><Icon size={26} /></div>
                <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>
            </div>
        </div>
    );

    const renderDashboard = () => (
        <>
            <PageHead title={`${greeting(now.getHours())}, ${teacherName.split(' ')[0]}!`} sub={todayLessons.length ? `Bugun ${todayLessons.length} ta dars · ${doneToday} tasi o'tdi` : "Bugun darsingiz yo'q"} action={<div className="date-pill">{dateText}</div>} />

            {upcoming ? (
                <div className={`tn-hero${upcoming.minsFromNow <= 0 ? ' live' : ''}`}>
                    <span className="tn-ic"><PlayCircle size={30} /></span>
                    <div className="tn-main">
                        <small>{upcoming.minsFromNow <= 0 ? 'Hozir dars' : 'Keyingi dars'}</small>
                        <b>{upcoming.l.group.name}</b>
                        <span>{upcoming.l.group.course?.name || ''}</span>
                    </div>
                    <div className="tn-time"><time>{hhmm(upcoming.l.group.start_time)}</time><em>{upText(upcoming)}</em></div>
                </div>
            ) : mine.length ? <div className="tn-hero idle"><Sparkles size={26} /><div className="tn-main"><b>Bu hafta boshqa dars yo'q</b><span>Dam oling!</span></div></div> : null}

            <div className="grid-4">
                <Stat icon={Layers} tint="rgba(109,131,242,.16)" color="#8b9cf7" label="Guruhlarim" value={mine.length} />
                <Stat icon={BookOpen} tint="rgba(167,139,250,.16)" color="#b4a0fb" label="Kurslar" value={courseCount} />
                <Stat icon={CalendarCheck} tint="rgba(52,211,153,.16)" color="#34d399" label="Bugungi darslar" value={todayLessons.length} />
                <Stat icon={CalendarDays} tint="rgba(251,191,36,.16)" color="#fbbf24" label="Haftalik darslar" value={lessons.length} />
            </div>

            <div className="card tn-week">
                <div className="card-head"><h3>Bu hafta</h3><button className="link" onClick={() => setPage('timetable')}>Jadval <ChevronRight size={14} /></button></div>
                <div className="wk">
                    {WEEK.map(w => {
                        const n = lessons.filter(l => l.day === w.d).length;
                        return (
                            <button key={w.d} className={`wk-day${w.d === todayNo ? ' today' : ''}${n ? ' has' : ''}`} onClick={() => setPage('timetable')}>
                                <b>{w.short}</b><span>{n ? `${n} dars` : '—'}</span>
                                <i>{Array.from({ length: Math.min(n, 4) }, (_, k) => <u key={k} />)}</i>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid-3">
                <div className="card">
                    <div className="card-head"><h3>Bugungi darslar</h3></div>
                    {todayLessons.length ? (
                        <ul className="tl">
                            {todayLessons.map((l, i) => {
                                const st = stateOf(l);
                                return (
                                    <li key={i} className={st.k}>
                                        <span className="tl-dot" style={{ background: l.color }} />
                                        <div className="tl-body"><b>{l.group.name}</b><span>{l.group.course?.name || '-'}</span>
                                            {st.k === 'live' && <div className="tl-bar"><i style={{ width: `${st.pct}%` }} /></div>}
                                        </div>
                                        <div className="tl-side"><time><Clock size={12} /> {hhmm(l.group.start_time)}</time><em className={`st ${st.k}`}>{st.label}</em></div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : <Empty text="Bugun darsingiz yo'q. Yaxshi dam oling!" />}
                </div>

                <div className="card">
                    <div className="card-head"><h3>Guruhlarim</h3><button className="link" onClick={() => setPage('groups')}>Hammasi →</button></div>
                    {mine.length ? (
                        <ul className="rank">
                            {mine.slice(0, 5).map((g, i) => (
                                <li key={g.id}><span className="avatar" style={{ background: COLORS[i % COLORS.length] + '26', color: COLORS[i % COLORS.length] }}>{initials(g.name)}</span>
                                    <div><b>{g.name}</b><span>{g.course?.name || '-'}</span></div>
                                    <em>{g.days} · {hhmm(g.start_time)}</em>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="Sizga hali guruh biriktirilmagan" />}
                </div>
            </div>
        </>
    );

    const renderGroups = () => (<>
        <PageHead title="Guruhlarim" sub={`Jami: ${mine.length} ta · ${courseCount} ta kurs`}
            action={<button className="btn ghost" onClick={exportCsv} disabled={!mine.length}><Download size={16} /> CSV</button>} />
        {courses.length > 1 && (
            <div className="fchips">
                <button className={courseFilter === 'all' ? 'on' : ''} onClick={() => setCourseFilter('all')}>Barchasi</button>
                {courses.map(([id, name]) => <button key={id} className={String(courseFilter) === String(id) ? 'on' : ''} onClick={() => setCourseFilter(id)}>{name}</button>)}
            </div>
        )}
        {fGroups.length ? (
            <div className="gcards">
                {fGroups.map((g) => {
                    const col = COLORS[mine.indexOf(g) % COLORS.length];
                    const ds = parseDays(g.days);
                    return (
                        <div key={g.id} className="card gcard" style={{ '--gc': col }}>
                            <div className="gc-top"><span className="avatar lg" style={{ background: col + '26', color: col }}>{initials(g.name)}</span>
                                <div><b>{g.name}</b><span>{g.course?.name || '-'}</span></div></div>
                            <div className="gc-days">{WEEK.map(w => <i key={w.d} className={ds.includes(w.d) ? 'on' : ''}>{w.short}</i>)}</div>
                            <div className="gc-foot"><span className="chip"><Clock size={13} /> {hhmm(g.start_time)}</span><span className="chip">{g.days}</span></div>
                        </div>
                    );
                })}
            </div>
        ) : <div className="card"><Empty text={q || courseFilter !== 'all' ? 'Hech narsa topilmadi' : 'Sizga hali guruh biriktirilmagan'} /></div>}
    </>);

    const renderTimetable = () => (<>
        <PageHead title="Dars jadvali" sub={`Haftalik jadval · bitta dars ${lessonMin} daqiqa`} action={<div className="date-pill">{DAY_NAME[todayNo]}</div>} />
        <div className="tt">
            {WEEK.map(w => {
                const list = lessons.filter(l => l.day === w.d).sort((a, b) => toMin(a.group.start_time) - toMin(b.group.start_time));
                return (
                    <div key={w.d} className={`tt-col ${w.d === todayNo ? 'today' : ''}`}>
                        <div className="tt-head"><b>{w.short}</b><span>{w.name}</span></div>
                        {list.length ? list.map((l, i) => {
                            const st = w.d === todayNo ? stateOf(l) : null;
                            return (
                                <div key={i} className={`tt-item${st ? ` ${st.k}` : ''}`} style={{ borderColor: l.color, background: l.color + '1c' }}>
                                    <b>{hhmm(l.group.start_time)} <small>– {`${String(Math.floor((toMin(l.group.start_time) + lessonMin) / 60) % 24).padStart(2, '0')}:${String((toMin(l.group.start_time) + lessonMin) % 60).padStart(2, '0')}`}</small></b>
                                    <span>{l.group.name}</span><em>{l.group.course?.name}</em>
                                    {st && <u className={`st ${st.k}`}>{st.label}</u>}
                                </div>
                            );
                        }) : <div className="tt-none">Dam olish</div>}
                    </div>
                );
            })}
        </div></>);

    const T = BASIC_THEMES.find(t => t.id === themeId) || BASIC_THEMES[0];
    const renderSettings = () => (<>
        <PageHead title="Sozlamalar" sub="Hisob, xavfsizlik va ko'rinish" />
        <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-head"><div><h3><Palette size={17} /> Ko'rinish</h3><small className="mono-sub">Joriy mavzu: {T.label}</small></div>
                <button className="btn primary" onClick={() => setThemeOpen(true)}><Palette size={16} /> Mavzuni o'zgartirish</button></div>
            <p className="hint" style={{ margin: 0 }}>Kompaniya {company.name} ranglari standart sifatida ishlatiladi. Qulay mavzuni o'zingiz tanlashingiz mumkin.</p>
        </div>
        <div className="set-grid">
            <div className="card">
                <div className="card-head"><h3><UserIcon size={17} /> Profil</h3></div>
                <dl className="kv">
                    <div><dt>Ism</dt><dd>{teacherName}</dd></div>
                    <div><dt>Login</dt><dd>{me.username || '—'}</dd></div>
                    <div><dt>Rol</dt><dd>O'qituvchi</dd></div>
                    <div><dt>Markaz</dt><dd><Building2 size={13} /> {company.name}</dd></div>
                </dl>
            </div>
            <div className="card">
                <div className="card-head"><h3><Lock size={17} /> Parolni o'zgartirish</h3></div>
                <form onSubmit={changePassword} className="form">
                    <label>Eski parol<input type={showPw ? 'text' : 'password'} value={pw.old_password} onChange={e => setPw({ ...pw, old_password: e.target.value })} required /></label>
                    <label>Yangi parol<input type={showPw ? 'text' : 'password'} minLength={3} value={pw.new_password} onChange={e => setPw({ ...pw, new_password: e.target.value })} required /></label>
                    <label>Tasdiqlash<input type={showPw ? 'text' : 'password'} value={pwConfirm} onChange={e => setPwConfirm(e.target.value)} required /></label>
                    <div className="strength"><span>PAROL KUCHI</span><b>{scoreTxt}</b></div>
                    <div className="meter">{[0, 1, 2, 3].map(i => <i key={i} className={i < score ? `on s${score}` : ''} />)}</div>
                    {pwConfirm && pv !== pwConfirm && <p className="hint bad">Parollar mos kelmayapti</p>}
                    <div className="two-btn">
                        <button type="button" className="btn ghost" onClick={() => setShowPw(v => !v)}>{showPw ? <EyeOff size={15} /> : <Eye size={15} />} {showPw ? 'Yashirish' : "Ko'rsatish"}</button>
                        <button className="btn primary" disabled={busy}>Parolni saqlash</button>
                    </div>
                    <p className="hint">Saqlangandan so'ng tizimdan chiqarilasiz va yangi parol bilan qayta kirasiz.</p>
                </form>
            </div>
        </div></>);

    const renderPage = () => ({ dashboard: renderDashboard, groups: renderGroups, timetable: renderTimetable, settings: renderSettings }[page])();
    const current = MENU.find(m => m.id === page);

    return (
        <div className={`shell neo th-${resolved}`} style={{ position: 'relative', overflow: 'hidden', ...accentStyle }}>
            <style>{BASE_CSS}</style><style>{THEME_CSS}</style><style>{THEMES_CSS}</style><style>{EXTRA_CSS}</style>
            {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="brand"><div className="brand-logo">{company.logo ? <img src={company.logo} alt="" /> : <LayoutDashboard size={22} />}</div><div><b>{company.name}</b><span>O'qituvchi paneli</span></div></div>
                <nav>
                    {MENU.map(m => (
                        <button key={m.id} className={page === m.id ? 'active' : ''} onClick={() => { setPage(m.id); setQuery(''); setSidebarOpen(false); }}>
                            <m.icon size={19} />{m.label}
                            {m.id === 'groups' && mine.length > 0 && <em className="nav-count">{mine.length}</em>}
                        </button>
                    ))}
                </nav>
                <button className="logout" onClick={logout}><LogOut size={18} /> Tizimdan chiqish</button>
            </aside>

            <div className="main">
                <header className="topbar">
                    <button className="menu-btn" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
                    <div className="search"><Search size={17} />
                        <input ref={searchRef} placeholder={page === 'groups' ? 'Guruh, kurs yoki kun... ( / )' : `Qidirish: ${current?.label.toLowerCase()}...`} value={query} onChange={e => setQuery(e.target.value)} disabled={page !== 'groups'} />
                    </div>
                    <button className="theme-btn" onClick={() => setThemeOpen(true)} title="Mavzu"><Palette size={16} /><span>{T.label}</span></button>
                    <div className="profile"><span className="avatar lg">{initials(teacherName)}</span>
                        <div><b>{teacherName}</b><span>O'qituvchi</span></div>
                    </div>
                </header>

                <main className="content">
                    {loadError && (
                        <div className="banner"><AlertCircle size={18} /> Ma'lumotlarni yuklab bo'lmadi: {loadError}
                            <button onClick={fetchData}>Qayta urinish</button></div>
                    )}
                    {!loading && !me.id && (
                        <div className="banner"><AlertCircle size={18} /> Guruhlaringizni ko'rsatish uchun tizimdan chiqib, qaytadan kiring.
                            <button onClick={logout}>Chiqish</button></div>
                    )}
                    {loading ? <div className="loading"><div className="spinner" />Yuklanmoqda... (server uyg'onishi 1 daqiqagacha olishi mumkin)</div> : renderPage()}
                </main>
            </div>

            {themeOpen && (
                <div className="modal-bg themes-bg" onClick={() => { setThemeOpen(false); setPreview(null); }}>
                    <div className="modal themes-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-head"><h3>Mavzular</h3><button className="icon-btn" onClick={() => { setThemeOpen(false); setPreview(null); }}><X size={18} /></button></div>
                        <div className="tgal">
                            {BASIC_THEMES.map(t => (
                                <button key={t.id} className={`tcard${themeId === t.id ? ' on' : ''}`} onClick={() => applyTheme(t.id)}
                                    onMouseEnter={() => { try { if (window.matchMedia('(hover: hover)').matches && t.id !== 'auto') setPreview(t.id); } catch { /* ignore */ } }}
                                    onMouseLeave={() => setPreview(null)}>
                                    <div className={`tp th-${t.id === 'auto' ? (sysDark ? 'dark' : 'light') : t.id}`}>
                                        <div className="s"><u /><u /><u /><u /></div>
                                        <div className="m"><div className="r"><i /><i /><i /></div>
                                            <div className="c"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0,30 C15,28 20,12 35,16 S60,30 72,14 S92,8 100,6" fill="none" stroke="var(--t-accent)" strokeWidth="2.4" /></svg></div></div>
                                    </div>
                                    <div className="tmeta"><b><t.icon size={14} />{t.label}</b><span>{t.tag}</span>{themeId === t.id && <i className="tick"><Check size={13} /></i>}</div>
                                </button>
                            ))}
                        </div>
                        <p className="app-note">Kursorni kartaga olib borsangiz, mavzu vaqtincha ko'rinadi. Bossangiz saqlanadi. Boshqa uslublar keyingi yangilanishlarda qo'shiladi.</p>
                    </div>
                </div>
            )}

            {toast && <div className={`toast ${toast.type}`}>{toast.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}{toast.text}</div>}
        </div>
    );
}

const EXTRA_CSS = `
.shell.neo{--ink:var(--t-text);--muted:var(--t-text2)}
.tn-hero{display:flex;align-items:center;gap:18px;padding:20px 24px;border-radius:20px;margin-bottom:18px;color:var(--t-ink,#fff);background:linear-gradient(135deg,var(--t-accent),color-mix(in srgb,var(--t-accent) 55%,#8b5cf6));box-shadow:0 14px 34px color-mix(in srgb,var(--t-accent) 32%,transparent)}
.tn-hero.idle{background:var(--t-surf);color:var(--t-text);box-shadow:none;border:1px solid var(--t-line)}
.tn-hero.live{animation:tnPulse 2.4s ease-in-out infinite}
@keyframes tnPulse{0%,100%{box-shadow:0 14px 34px color-mix(in srgb,var(--t-accent) 32%,transparent)}50%{box-shadow:0 14px 44px color-mix(in srgb,var(--t-accent) 55%,transparent)}}
.tn-ic{width:54px;height:54px;border-radius:16px;display:grid;place-items:center;background:rgba(255,255,255,.2)}
.tn-main{flex:1;display:grid;gap:2px;min-width:0}.tn-main small{opacity:.8;font-size:12.5px;text-transform:uppercase;letter-spacing:.07em}
.tn-main b{font-size:21px}.tn-main span{opacity:.85;font-size:13.5px}
.tn-time{text-align:right;display:grid;gap:2px}.tn-time time{font-size:34px;font-weight:700;line-height:1}.tn-time em{font-style:normal;font-size:13px;opacity:.9}
.tn-week{margin-bottom:18px}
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
.two-btn{display:flex;gap:10px;justify-content:space-between}
.theme-btn span{margin-left:6px}
.kv{display:grid;gap:12px;margin:0}.kv div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dashed var(--t-line);padding-bottom:10px}.kv dt{color:var(--t-text2)}.kv dd{margin:0;font-weight:600;display:flex;align-items:center;gap:6px}
.set-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
@media(max-width:1100px){.tt{grid-template-columns:repeat(3,1fr)}.wk{grid-template-columns:repeat(3,1fr)}.set-grid{grid-template-columns:1fr}}
@media(max-width:560px){.tt,.wk{grid-template-columns:1fr 1fr}.tn-time time{font-size:24px}.tn-hero{flex-wrap:wrap}.theme-btn span{display:none}}
`;

export default TeacherDashboard;
