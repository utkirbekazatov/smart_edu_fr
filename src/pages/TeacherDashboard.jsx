import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import {
    LayoutDashboard, Layers, CalendarDays, Settings, LogOut, Search, Menu, Clock,
    BookOpen, CalendarCheck, CheckCircle2, AlertCircle, Lock, PlayCircle
} from 'lucide-react';
import { BASE_CSS } from './dashboardCss';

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
const COLORS = ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
const hhmm = (t) => String(t || '').slice(0, 5);

// "Toq" -> Du/Ch/Ju, "Juft" -> Se/Pa/Sh, kun nomlari yozilgan bo'lsa ham tushunadi
function parseDays(text = '') {
    const t = text.toLowerCase();
    const set = new Set();
    if (/toq/.test(t)) [1, 3, 5].forEach(x => set.add(x));
    if (/juft/.test(t)) [2, 4, 6].forEach(x => set.add(x));
    if (/har\s*kun|kunda/.test(t)) [1, 2, 3, 4, 5, 6].forEach(x => set.add(x));
    const names = { du: 1, dush: 1, se: 2, sesh: 2, ch: 3, chor: 3, pa: 4, pay: 4, ju: 5, jum: 5, sh: 6, shan: 6 };
    t.split(/[^a-z']+/).forEach(w => { if (w && names[w]) set.add(names[w]); });
    return [...set];
}

function TeacherDashboard() {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [page, setPage] = useState('dashboard');
    const [query, setQuery] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [toast, setToast] = useState(null);
    const [busy, setBusy] = useState(false);
    const [pw, setPw] = useState({ old_password: '', new_password: '' });

    const token = localStorage.getItem('token');
    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    let me = {};
    try { me = JSON.parse(localStorage.getItem('user') || '{}') || {}; } catch { /* ignore */ }
    const teacherName = me.name || "Ustoz";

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

    const changePassword = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            await axios.post(`${API}/user/change-password`, pw, { headers });
            notify("Parol o'zgardi, qaytadan kiring");
            localStorage.clear();
            setTimeout(() => window.location.replace('/login'), 1200);
        } catch (err) {
            notify(err.response?.data?.message || "Parolni o'zgartirib bo'lmadi", 'err');
        } finally { setBusy(false); }
    };
    const logout = () => { localStorage.clear(); window.location.replace('/'); };

    // Faqat shu o'qituvchining guruhlari
    const mine = useMemo(() => groups.filter(g => String(g.teacher_id) === String(me.id)), [groups, me.id]);

    const lessons = useMemo(() => mine.flatMap((g, gi) =>
        parseDays(g.days).map(d => ({ day: d, group: g, color: COLORS[gi % COLORS.length] }))
    ), [mine]);

    const todayNo = new Date().getDay();
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const toMin = (t) => { const [h, m] = hhmm(t).split(':').map(Number); return (h || 0) * 60 + (m || 0); };
    const todayLessons = lessons.filter(l => l.day === todayNo).sort((a, b) => toMin(a.group.start_time) - toMin(b.group.start_time));
    const nextLesson = todayLessons.find(l => toMin(l.group.start_time) >= nowMin);
    const courseCount = new Set(mine.map(g => g.course_id)).size;

    const q = query.trim().toLowerCase();
    const fGroups = mine.filter(g => !q || [g.name, g.course?.name, g.days].some(v => String(v ?? '').toLowerCase().includes(q)));

    const dateText = (() => {
        const M = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
        const d = new Date();
        return `${d.getDate()}-${M[d.getMonth()]}, ${d.getFullYear()}`;
    })();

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
            <PageHead title={`Xush kelibsiz, ${teacherName}!`} sub="Bugungi darslaringiz va guruhlaringiz." action={<div className="date-pill">{dateText}</div>} />

            <div className="grid-4">
                <Stat icon={Layers} tint="#e8f0ff" color="#2563eb" label="Guruhlarim" value={mine.length} />
                <Stat icon={BookOpen} tint="#f0eaff" color="#8b5cf6" label="Kurslar" value={courseCount} />
                <Stat icon={CalendarCheck} tint="#e3f8ef" color="#10b981" label="Bugungi darslar" value={todayLessons.length} />
                <Stat icon={CalendarDays} tint="#fff1de" color="#f59e0b" label="Haftalik darslar" value={lessons.length} />
            </div>

            {nextLesson && (
                <div className="next-lesson">
                    <PlayCircle size={34} />
                    <div><span>Keyingi dars</span><b>{nextLesson.group.name} · {nextLesson.group.course?.name || ''}</b></div>
                    <time>{hhmm(nextLesson.group.start_time)}</time>
                </div>
            )}

            <div className="grid-3">
                <div className="card">
                    <div className="card-head"><h3>Bugungi darslar</h3></div>
                    {todayLessons.length ? (
                        <ul className="activity one">
                            {todayLessons.map((l, i) => (
                                <li key={i}><i style={{ background: l.color }} />
                                    <div><b>{l.group.name}</b><span>{l.group.course?.name || '-'}</span></div>
                                    <time><Clock size={12} /> {hhmm(l.group.start_time)}</time>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="Bugun darsingiz yo'q. Yaxshi dam oling!" />}
                </div>

                <div className="card">
                    <div className="card-head"><h3>Guruhlarim</h3><button className="link" onClick={() => setPage('groups')}>Hammasi →</button></div>
                    {mine.length ? (
                        <ul className="rank">
                            {mine.slice(0, 5).map((g, i) => (
                                <li key={g.id}><span className="avatar" style={{ background: COLORS[i % COLORS.length] + '22', color: COLORS[i % COLORS.length] }}>{initials(g.name)}</span>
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
        <PageHead title="Guruhlarim" sub={`Jami: ${mine.length} ta`} />
        <div className="card"><div className="table-wrap"><table>
            <thead><tr><th>Guruh</th><th>Kurs</th><th>Kunlar</th><th>Boshlanish</th></tr></thead>
            <tbody>{fGroups.length ? fGroups.map(g => (
                <tr key={g.id}>
                    <td><b>{g.name}</b></td><td>{g.course?.name || '-'}</td>
                    <td><span className="chip">{g.days}</span></td>
                    <td className="muted"><span className="chip"><Clock size={13} /> {hhmm(g.start_time)}</span></td>
                </tr>
            )) : <tr><td colSpan="4"><Empty text={q ? 'Hech narsa topilmadi' : "Sizga hali guruh biriktirilmagan"} /></td></tr>}</tbody>
        </table></div></div></>);

    const renderTimetable = () => (<>
        <PageHead title="Dars jadvali" sub="Haftalik jadvalingiz (Toq: Du-Ch-Ju, Juft: Se-Pa-Sh)" />
        <div className="tt">
            {WEEK.map(w => {
                const list = lessons.filter(l => l.day === w.d).sort((a, b) => toMin(a.group.start_time) - toMin(b.group.start_time));
                return (
                    <div key={w.d} className={`tt-col ${w.d === todayNo ? 'today' : ''}`}>
                        <div className="tt-head"><b>{w.short}</b><span>{w.name}</span></div>
                        {list.length ? list.map((l, i) => (
                            <div key={i} className="tt-item" style={{ borderColor: l.color, background: l.color + '14' }}>
                                <b>{hhmm(l.group.start_time)}</b><span>{l.group.name}</span><em>{l.group.course?.name}</em>
                            </div>
                        )) : <div className="tt-none">—</div>}
                    </div>
                );
            })}
        </div></>);

    const renderSettings = () => (<>
        <PageHead title="Sozlamalar" sub="Hisobingiz xavfsizligi" />
        <div className="card narrow">
            <div className="card-head"><h3><Lock size={17} /> Parolni o'zgartirish</h3></div>
            <form onSubmit={changePassword} className="form">
                <label>Eski parol<input type="password" value={pw.old_password} onChange={e => setPw({ ...pw, old_password: e.target.value })} required /></label>
                <label>Yangi parol<input type="password" minLength={3} value={pw.new_password} onChange={e => setPw({ ...pw, new_password: e.target.value })} required /></label>
                <button className="btn primary" disabled={busy}>Parolni saqlash</button>
                <p className="hint">Saqlangandan so'ng tizimdan chiqarilasiz va yangi parol bilan qayta kirasiz.</p>
            </form>
        </div></>);

    const renderPage = () => ({ dashboard: renderDashboard, groups: renderGroups, timetable: renderTimetable, settings: renderSettings }[page])();
    const current = MENU.find(m => m.id === page);

    return (
        <div className="shell">
            <style>{BASE_CSS + EXTRA_CSS}</style>
            {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="brand"><div className="brand-logo"><LayoutDashboard size={24} /></div><div><b>SmartEdu</b><span>O'qituvchi paneli</span></div></div>
                <nav>
                    {MENU.map(m => (
                        <button key={m.id} className={page === m.id ? 'active' : ''} onClick={() => { setPage(m.id); setQuery(''); setSidebarOpen(false); }}>
                            <m.icon size={19} />{m.label}
                        </button>
                    ))}
                </nav>
                <button className="logout" onClick={logout}><LogOut size={18} /> Tizimdan chiqish</button>
            </aside>

            <div className="main">
                <header className="topbar">
                    <button className="menu-btn" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
                    <div className="search"><Search size={17} />
                        <input placeholder={`Qidirish: ${current?.label.toLowerCase()}...`} value={query} onChange={e => setQuery(e.target.value)} disabled={page !== 'groups'} />
                    </div>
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

            {toast && <div className={`toast ${toast.type}`}>{toast.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}{toast.text}</div>}
        </div>
    );
}

const EXTRA_CSS = `
.activity.one{grid-template-columns:1fr}
.activity time{display:flex;align-items:center;gap:5px;font-weight:600;color:var(--ink)}
.next-lesson{display:flex;align-items:center;gap:16px;background:linear-gradient(135deg,#2563eb,#4f46e5);color:#fff;border-radius:18px;padding:20px 24px;margin-bottom:18px;box-shadow:0 10px 24px rgba(37,99,235,.28)}
.next-lesson div{flex:1}.next-lesson span{display:block;opacity:.8;font-size:13px}.next-lesson b{font-size:18px}
.next-lesson time{font-size:28px;font-weight:700}
.tt{display:grid;grid-template-columns:repeat(6,1fr);gap:12px}
.tt-col{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px;min-height:220px}
.tt-col.today{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.12)}
.tt-head{display:flex;flex-direction:column;padding-bottom:8px;border-bottom:1px solid var(--line)}
.tt-head b{font-size:16px;color:var(--navy)}.tt-head span{font-size:12px;color:var(--muted)}
.tt-item{border-left:4px solid;border-radius:10px;padding:9px 11px;display:flex;flex-direction:column;gap:2px}
.tt-item b{font-size:15px}.tt-item span{font-weight:600}.tt-item em{font-style:normal;font-size:12px;color:var(--muted)}
.tt-none{color:var(--muted);text-align:center;padding:16px 0}
@media(max-width:1100px){.tt{grid-template-columns:repeat(3,1fr)}}
@media(max-width:560px){.tt{grid-template-columns:1fr}.next-lesson time{font-size:22px}}
`;

export default TeacherDashboard;
