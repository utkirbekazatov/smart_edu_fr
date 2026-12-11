import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import {
    LayoutDashboard, BookOpen, Layers, Settings, LogOut, Search, Menu, Clock, User,
    CheckCircle2, AlertCircle, Lock, GraduationCap, Wallet, CalendarDays
} from 'lucide-react';
import { BASE_CSS } from './dashboardCss';

const API = 'https://smart-edu-backend-vdcl.onrender.com/api';

const MENU = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'Kurslar', icon: BookOpen },
    { id: 'groups', label: 'Guruhlar', icon: Layers },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
];
const COLORS = ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

const money = (n) => new Intl.NumberFormat('uz-UZ').format(n || 0);
const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
const hhmm = (t) => String(t || '').slice(0, 5);
const fmtDate = (iso) => {
    if (!iso) return '-';
    const d = new Date(iso);
    return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
};

function StudentProfile() {
    const [courses, setCourses] = useState([]);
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
    const name = me.name || "O'quvchi";

    const notify = (text, type = 'ok') => { setToast({ text, type }); setTimeout(() => setToast(null), 3500); };

    const fetchData = useCallback(async () => {
        try {
            const [c, g] = await Promise.all([
                axios.get(`${API}/courses`, { headers }),
                axios.get(`${API}/groups`, { headers }),
            ]);
            setCourses(Array.isArray(c.data) ? c.data : []);
            setGroups(Array.isArray(g.data) ? g.data : []);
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

    const q = query.trim().toLowerCase();
    const has = (...v) => !q || v.some(x => String(x ?? '').toLowerCase().includes(q));
    const fCourses = courses.filter(c => has(c.name, c.description));
    const fGroups = groups.filter(g => has(g.name, g.course?.name, g.teacher?.name, g.days));
    const current = MENU.find(m => m.id === page);

    const dateText = (() => { const d = new Date(); return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`; })();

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

    const CourseCards = ({ list }) => (
        list.length ? (
            <div className="course-grid">
                {list.map((c, i) => {
                    const n = groups.filter(g => g.course_id === c.id).length;
                    const col = COLORS[i % COLORS.length];
                    return (
                        <div key={c.id} className="card course" style={{ borderTop: `4px solid ${col}` }}>
                            <div className="course-ic" style={{ background: col + '18', color: col }}><BookOpen size={22} /></div>
                            <h4>{c.name}</h4>
                            <p>{c.description || 'Kurs haqida qisqacha tavsif hozircha yo\'q.'}</p>
                            <div className="course-foot"><b>{money(c.price)} so'm<small> / oyiga</small></b><span className="chip">{n} guruh</span></div>
                        </div>
                    );
                })}
            </div>
        ) : <div className="card"><Empty text={q ? 'Hech narsa topilmadi' : "Hozircha kurslar yo'q"} /></div>
    );

    const GroupTable = ({ list }) => (
        <div className="table-wrap"><table>
            <thead><tr><th>Guruh</th><th>Kurs</th><th>O'qituvchi</th><th>Vaqt</th></tr></thead>
            <tbody>{list.length ? list.map(g => (
                <tr key={g.id}>
                    <td><b>{g.name}</b></td><td>{g.course?.name || '-'}</td>
                    <td><div className="person"><span className="avatar">{initials(g.teacher?.name)}</span>{g.teacher?.name || '-'}</div></td>
                    <td className="muted"><span className="chip"><Clock size={13} /> {g.days} · {hhmm(g.start_time)}</span></td>
                </tr>
            )) : <tr><td colSpan="4"><Empty text={q ? 'Hech narsa topilmadi' : "Hozircha guruhlar yo'q"} /></td></tr>}</tbody>
        </table></div>
    );

    const renderDashboard = () => (<>
        <PageHead title={`Xush kelibsiz, ${name}!`} sub="O'quv markazimizdagi kurslar va guruhlar bilan tanishing." action={<div className="date-pill">{dateText}</div>} />

        <div className="grid-main">
            <div className="card profile-card">
                <span className="avatar xl">{initials(name)}</span>
                <div>
                    <h3>{name}</h3>
                    <p>O'quvchi</p>
                    <div className="meta">
                        <span><User size={15} /> Login: <b>{me.username || '-'}</b></span>
                        <span><CalendarDays size={15} /> Qo'shilgan: <b>{fmtDate(me.created_at)}</b></span>
                    </div>
                </div>
            </div>
            <div className="grid-2s">
                <Stat icon={BookOpen} tint="#f0eaff" color="#8b5cf6" label="Mavjud kurslar" value={courses.length} />
                <Stat icon={Layers} tint="#e3f8ef" color="#10b981" label="Ochiq guruhlar" value={groups.length} />
            </div>
        </div>

        <div className="card" style={{ marginBottom: 18 }}>
            <div className="card-head"><h3><GraduationCap size={18} /> Kurslarimiz</h3><button className="link" onClick={() => setPage('courses')}>Hammasi →</button></div>
            {courses.length ? <CourseCards list={courses.slice(0, 3)} /> : <Empty text="Hozircha kurslar yo'q" />}
        </div>

        <div className="card">
            <div className="card-head"><h3><Wallet size={18} /> Dars jadvali</h3><button className="link" onClick={() => setPage('groups')}>Hammasi →</button></div>
            <GroupTable list={groups.slice(0, 5)} />
        </div>
    </>);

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

    const renderPage = () => {
        if (page === 'dashboard') return renderDashboard();
        if (page === 'courses') return (<><PageHead title="Kurslar" sub={`Jami: ${courses.length} ta`} /><CourseCards list={fCourses} /></>);
        if (page === 'groups') return (<><PageHead title="Guruhlar" sub={`Jami: ${groups.length} ta`} /><div className="card"><GroupTable list={fGroups} /></div></>);
        return renderSettings();
    };

    return (
        <div className="shell">
            <style>{BASE_CSS + EXTRA_CSS}</style>
            {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="brand"><div className="brand-logo"><GraduationCap size={26} /></div><div><b>SmartEdu</b><span>O'quvchi paneli</span></div></div>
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
                        <input placeholder={`Qidirish: ${current?.label.toLowerCase()}...`} value={query} onChange={e => setQuery(e.target.value)} disabled={page !== 'courses' && page !== 'groups'} />
                    </div>
                    <div className="profile"><span className="avatar lg">{initials(name)}</span>
                        <div><b>{name}</b><span>O'quvchi</span></div>
                    </div>
                </header>
                <main className="content">
                    {loadError && (
                        <div className="banner"><AlertCircle size={18} /> Ma'lumotlarni yuklab bo'lmadi: {loadError}
                            <button onClick={fetchData}>Qayta urinish</button></div>
                    )}
                    {loading ? <div className="loading"><div className="spinner" />Yuklanmoqda... (server uyg'onishi 1 daqiqagacha olishi mumkin)</div> : renderPage()}
                </main>
            </div>

            {toast && <div className={`toast ${toast.type}`}>{toast.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}{toast.text}</div>}
        </div>
    );
}

const EXTRA_CSS = `
.avatar.xl{width:72px;height:72px;font-size:24px;background:var(--navy);color:#fff}
.profile-card{display:flex;align-items:center;gap:20px}
.profile-card h3{margin:0;font-size:20px;color:var(--navy)}.profile-card p{margin:2px 0 10px;color:var(--muted)}
.meta{display:flex;flex-wrap:wrap;gap:8px 22px;color:var(--muted)}.meta span{display:flex;align-items:center;gap:7px}.meta b{color:var(--ink)}
.grid-2s{display:grid;grid-template-columns:1fr;gap:18px}
.course-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.card.course{display:flex;flex-direction:column;gap:8px;padding:20px}
.course-ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center}
.course h4{margin:6px 0 0;font-size:17px;color:var(--navy)}
.course p{margin:0;color:var(--muted);flex:1;font-size:13px}
.course-foot{display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;flex-wrap:wrap}
.course-foot small{font-weight:400;color:var(--muted)}
@media(max-width:1100px){.course-grid{grid-template-columns:1fr 1fr}.grid-2s{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.course-grid,.grid-2s{grid-template-columns:1fr}.profile-card{flex-direction:column;text-align:center}.meta{justify-content:center}}
`;

export default StudentProfile;
