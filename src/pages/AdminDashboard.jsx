import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import {
    LayoutDashboard, GraduationCap, Users, BookOpen, Layers, Settings, LogOut,
    Search, Plus, X, Key, Trash2, Clock, Menu, Wallet, CheckCircle2, AlertCircle, Lock
} from 'lucide-react';

const API = 'https://smart-edu-backend-vdcl.onrender.com/api';

const MENU = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: "O'quvchilar", icon: GraduationCap },
    { id: 'teachers', label: "O'qituvchilar", icon: Users },
    { id: 'courses', label: 'Kurslar', icon: BookOpen },
    { id: 'groups', label: 'Guruhlar', icon: Layers },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
];

const PALETTE = ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];
const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

const money = (n) => new Intl.NumberFormat('uz-UZ').format(n || 0);
const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';

function timeAgo(iso) {
    const diff = Math.max(0, Date.now() - new Date(iso).getTime());
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'hozir';
    if (m < 60) return `${m} daqiqa oldin`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} soat oldin`;
    const d = Math.floor(h / 24);
    if (d < 30) return `${d} kun oldin`;
    return `${Math.floor(d / 30)} oy oldin`;
}

/* ---------- Kichik grafik komponentlari (SVG) ---------- */

function Sparkline({ values, color }) {
    const w = 140, h = 40;
    const max = Math.max(...values, 1);
    const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - (v / max) * (h - 10)]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="spark" preserveAspectRatio="none">
            <path d={`${line} L${w},${h} L0,${h} Z`} fill={color} opacity="0.12" />
            <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function LineChart({ labels, series }) {
    const w = 640, h = 240, pl = 34, pr = 10, pt = 14, pb = 28;
    const max = Math.max(4, ...series.flatMap(s => s.values));
    const niceMax = Math.ceil(max / 4) * 4;
    const x = (i) => pl + (i / (labels.length - 1)) * (w - pl - pr);
    const y = (v) => pt + (1 - v / niceMax) * (h - pt - pb);
    const ticks = [0, 1, 2, 3, 4].map(i => (niceMax / 4) * i);
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="chart-svg">
            {ticks.map(t => (
                <g key={t}>
                    <line x1={pl} x2={w - pr} y1={y(t)} y2={y(t)} stroke="#e8ecf4" />
                    <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8a94a8">{t}</text>
                </g>
            ))}
            {labels.map((l, i) => (
                <text key={l + i} x={x(i)} y={h - 8} textAnchor="middle" fontSize="11" fill="#8a94a8">{l}</text>
            ))}
            {series.map(s => {
                const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
                return (
                    <g key={s.name}>
                        <path d={`${d} L${x(labels.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={s.color} opacity="0.07" />
                        <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill="#fff" stroke={s.color} strokeWidth="2" />)}
                    </g>
                );
            })}
        </svg>
    );
}

function Donut({ items, total, centerLabel }) {
    const r = 52, c = 2 * Math.PI * r;
    let offset = 0;
    return (
        <svg viewBox="0 0 140 140" className="donut">
            <circle cx="70" cy="70" r={r} fill="none" stroke="#eef1f7" strokeWidth="20" />
            {total > 0 && items.map((it, i) => {
                const len = (it.value / total) * c;
                const el = (
                    <circle key={it.label} cx="70" cy="70" r={r} fill="none" stroke={PALETTE[i % PALETTE.length]}
                        strokeWidth="20" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset}
                        transform="rotate(-90 70 70)" />
                );
                offset += len;
                return el;
            })}
            <text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0f1b3d">{total}</text>
            <text x="70" y="86" textAnchor="middle" fontSize="11" fill="#8a94a8">{centerLabel}</text>
        </svg>
    );
}

/* ---------- Asosiy komponent ---------- */

function AdminDashboard() {
    const [teachers, setTeachers] = useState([]);
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');

    const [page, setPage] = useState('dashboard');
    const [query, setQuery] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [modal, setModal] = useState(null); // 'student' | 'teacher' | 'course' | 'group'
    const [toast, setToast] = useState(null);
    const [busy, setBusy] = useState(false);

    const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'student' });
    const [newCourse, setNewCourse] = useState({ name: '', price: '', description: '' });
    const [newGroup, setNewGroup] = useState({ name: '', course_id: '', teacher_id: '', days: '', start_time: '' });
    const [pw, setPw] = useState({ old_password: '', new_password: '' });

    const token = localStorage.getItem('token');
    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    let adminName = 'Admin';
    try { adminName = JSON.parse(localStorage.getItem('user') || '{}')?.name || 'Admin'; } catch { /* ignore */ }

    const notify = (text, type = 'ok') => {
        setToast({ text, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchData = useCallback(async () => {
        try {
            const [users, edu, grp] = await Promise.all([
                axios.get(`${API}/admin/users`, { headers }),
                axios.get(`${API}/courses`, { headers }),
                axios.get(`${API}/groups`, { headers }),
            ]);
            setTeachers(users.data?.teachers || []);
            setStudents(users.data?.students || []);
            setCourses(Array.isArray(edu.data) ? edu.data : []);
            setGroups(Array.isArray(grp.data) ? grp.data : []);
            setLoadError('');
        } catch (error) {
            setLoadError(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    }, [headers]);

    useEffect(() => { fetchData(); }, [fetchData]);

    /* ---- Amallar ---- */
    const run = async (fn, okText, errText) => {
        setBusy(true);
        try { await fn(); notify(okText); return true; }
        catch (e) { notify(e.response?.data?.message || errText, 'err'); return false; }
        finally { setBusy(false); }
    };

    const createUser = async (e) => {
        e.preventDefault();
        const ok = await run(() => axios.post(`${API}/admin/create-user`, newUser, { headers }),
            'Profil yaratildi', 'Profil yaratishda xatolik');
        if (ok) { setModal(null); setNewUser({ name: '', username: '', password: '', role: 'student' }); fetchData(); }
    };
    const createCourse = async (e) => {
        e.preventDefault();
        const ok = await run(() => axios.post(`${API}/admin/courses`, newCourse, { headers }),
            "Kurs qo'shildi", "Kurs qo'shishda xatolik");
        if (ok) { setModal(null); setNewCourse({ name: '', price: '', description: '' }); fetchData(); }
    };
    const createGroup = async (e) => {
        e.preventDefault();
        const ok = await run(() => axios.post(`${API}/admin/groups`, newGroup, { headers }),
            'Guruh yaratildi', 'Guruh yaratishda xatolik');
        if (ok) { setModal(null); setNewGroup({ name: '', course_id: '', teacher_id: '', days: '', start_time: '' }); fetchData(); }
    };
    const resetPassword = async (id, role, name) => {
        const np = prompt(`"${name}" uchun yangi parol (kamida 3 ta belgi):`);
        if (np === null) return;
        if (np.trim().length < 3) return notify('Parol kamida 3 ta belgi bo\'lsin', 'err');
        run(() => axios.post(`${API}/admin/reset-password`, { id, role, new_password: np }, { headers }),
            'Parol yangilandi', 'Parolni yangilashda xatolik');
    };
    const deleteUser = async (id, role, name) => {
        if (!confirm(`"${name}" profilini o'chirmoqchimisiz?`)) return;
        const ok = await run(() => axios.delete(`${API}/admin/users/${role}/${id}`, { headers }),
            "Profil o'chirildi", "O'chirishda xatolik");
        if (ok) fetchData();
    };
    const changePassword = async (e) => {
        e.preventDefault();
        const ok = await run(() => axios.post(`${API}/user/change-password`, pw, { headers }),
            "Parol o'zgardi, qaytadan kiring", "Parolni o'zgartirib bo'lmadi");
        if (ok) { localStorage.clear(); setTimeout(() => window.location.replace('/login'), 1200); }
    };
    const logout = () => { localStorage.clear(); window.location.replace('/'); };

    /* ---- Hisoblangan ma'lumotlar ---- */
    const stats = useMemo(() => {
        const now = new Date();
        const keys = Array.from({ length: 6 }, (_, i) => {
            const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
            return { y: d.getFullYear(), m: d.getMonth() };
        });
        const bucket = (list) => keys.map(k => list.filter(it => {
            const d = new Date(it.created_at);
            return d.getFullYear() === k.y && d.getMonth() === k.m;
        }).length);
        const byCourse = courses
            .map(c => ({ label: c.name, value: groups.filter(g => g.course_id === c.id).length }))
            .filter(x => x.value > 0);
        const teacherLoad = teachers
            .map(t => ({ ...t, count: groups.filter(g => g.teacher_id === t.id).length }))
            .sort((a, b) => b.count - a.count).slice(0, 5);
        const avgPrice = courses.length ? Math.round(courses.reduce((s, c) => s + Number(c.price || 0), 0) / courses.length) : 0;
        const activity = [
            ...students.map(s => ({ t: s.created_at, color: PALETTE[2], title: "Yangi o'quvchi qo'shildi", sub: s.name })),
            ...teachers.map(s => ({ t: s.created_at, color: PALETTE[1], title: "Yangi o'qituvchi qo'shildi", sub: s.name })),
            ...courses.map(s => ({ t: s.created_at, color: PALETTE[3], title: "Yangi kurs qo'shildi", sub: s.name })),
            ...groups.map(s => ({ t: s.created_at, color: PALETTE[0], title: 'Yangi guruh ochildi', sub: s.name })),
        ].filter(a => a.t).sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 6);
        return {
            labels: keys.map(k => MONTHS[k.m]),
            studentSeries: bucket(students),
            teacherSeries: bucket(teachers),
            courseSeries: bucket(courses),
            groupSeries: bucket(groups),
            byCourse, teacherLoad, avgPrice, activity,
        };
    }, [students, teachers, courses, groups]);

    const q = query.trim().toLowerCase();
    const match = (...vals) => !q || vals.some(v => String(v ?? '').toLowerCase().includes(q));
    const fStudents = students.filter(s => match(s.name, s.username));
    const fTeachers = teachers.filter(s => match(s.name, s.username));
    const fCourses = courses.filter(c => match(c.name));
    const fGroups = groups.filter(g => match(g.name, g.course?.name, g.teacher?.name));

    const FULL = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
    const nowD = new Date();
    const today = `${nowD.getDate()}-${FULL[nowD.getMonth()].toLowerCase()}, ${nowD.getFullYear()}`;
    const current = MENU.find(m => m.id === page);

    /* ---- Qismlar ---- */
    const StatCard = ({ icon: Icon, tint, label, value, series, color }) => (
        <div className="card stat">
            <div className="stat-top">
                <div className="stat-icon" style={{ background: tint, color }}><Icon size={26} /></div>
                <div>
                    <div className="stat-value">{value}</div>
                    <div className="stat-label">{label}</div>
                </div>
            </div>
            <Sparkline values={series} color={color} />
        </div>
    );

    const Empty = ({ text }) => <div className="empty">{text}</div>;

    const UserTable = ({ list, role }) => (
        <div className="table-wrap">
            <table>
                <thead><tr><th>Ism</th><th>Login</th><th>Qo'shilgan</th><th className="right">Amallar</th></tr></thead>
                <tbody>
                    {list.length ? list.map(u => (
                        <tr key={u.id}>
                            <td><div className="person"><span className="avatar">{initials(u.name)}</span>{u.name}</div></td>
                            <td className="muted">{u.username}</td>
                            <td className="muted">{u.created_at ? timeAgo(u.created_at) : '-'}</td>
                            <td className="right">
                                <button className="icon-btn warn" title="Parolni yangilash" onClick={() => resetPassword(u.id, role, u.name)}><Key size={15} /></button>
                                <button className="icon-btn danger" title="O'chirish" onClick={() => deleteUser(u.id, role, u.name)}><Trash2 size={15} /></button>
                            </td>
                        </tr>
                    )) : <tr><td colSpan="4"><Empty text={q ? 'Hech narsa topilmadi' : "Hozircha ma'lumot yo'q"} /></td></tr>}
                </tbody>
            </table>
        </div>
    );

    const GroupTable = ({ list }) => (
        <div className="table-wrap">
            <table>
                <thead><tr><th>Guruh</th><th>Kurs</th><th>O'qituvchi</th><th>Vaqt</th></tr></thead>
                <tbody>
                    {list.length ? list.map(g => (
                        <tr key={g.id}>
                            <td><b>{g.name}</b></td>
                            <td>{g.course?.name || '-'}</td>
                            <td>{g.teacher?.name || '-'}</td>
                            <td className="muted"><span className="chip"><Clock size={13} /> {g.days} · {String(g.start_time).slice(0, 5)}</span></td>
                        </tr>
                    )) : <tr><td colSpan="4"><Empty text={q ? 'Hech narsa topilmadi' : "Hozircha guruhlar yo'q"} /></td></tr>}
                </tbody>
            </table>
        </div>
    );

    const PageHead = ({ title, sub, action }) => (
        <div className="page-head">
            <div><h1>{title}</h1><p>{sub}</p></div>
            {action}
        </div>
    );

    const renderDashboard = () => (
        <>
            <PageHead title={`Xush kelibsiz, ${adminName}!`} sub="O'quv markazingizda bugun nima bo'layotgani." action={<div className="date-pill">{today}</div>} />
            <div className="grid-4">
                <StatCard icon={GraduationCap} tint="#e8f0ff" color="#2563eb" label="O'quvchilar" value={students.length} series={stats.studentSeries} />
                <StatCard icon={Users} tint="#f0eaff" color="#8b5cf6" label="O'qituvchilar" value={teachers.length} series={stats.teacherSeries} />
                <StatCard icon={Layers} tint="#e3f8ef" color="#10b981" label="Guruhlar" value={groups.length} series={stats.groupSeries} />
                <StatCard icon={Wallet} tint="#fff1de" color="#f59e0b" label="O'rtacha kurs narxi" value={`${money(stats.avgPrice)} so'm`} series={stats.courseSeries} />
            </div>

            <div className="grid-main">
                <div className="card">
                    <div className="card-head"><h3>Oxirgi 6 oyda qo'shilganlar</h3>
                        <div className="legend"><span><i style={{ background: PALETTE[0] }} />O'quvchilar</span><span><i style={{ background: PALETTE[1] }} />O'qituvchilar</span></div>
                    </div>
                    <LineChart labels={stats.labels} series={[
                        { name: "O'quvchilar", color: PALETTE[0], values: stats.studentSeries },
                        { name: "O'qituvchilar", color: PALETTE[1], values: stats.teacherSeries },
                    ]} />
                </div>

                <div className="card">
                    <div className="card-head"><h3>Tezkor amallar</h3></div>
                    <div className="quick">
                        <button onClick={() => { setNewUser({ ...newUser, role: 'student' }); setModal('student'); }}><span style={{ background: '#e8f0ff', color: '#2563eb' }}><GraduationCap size={22} /></span>O'quvchi qo'shish</button>
                        <button onClick={() => { setNewUser({ ...newUser, role: 'teacher' }); setModal('teacher'); }}><span style={{ background: '#f0eaff', color: '#8b5cf6' }}><Users size={22} /></span>O'qituvchi qo'shish</button>
                        <button onClick={() => setModal('course')}><span style={{ background: '#fff1de', color: '#f59e0b' }}><BookOpen size={22} /></span>Kurs qo'shish</button>
                        <button onClick={() => setModal('group')}><span style={{ background: '#e3f8ef', color: '#10b981' }}><Layers size={22} /></span>Guruh ochish</button>
                    </div>
                </div>

                <div className="card">
                    <div className="card-head"><h3>So'nggi faollik</h3></div>
                    {stats.activity.length ? (
                        <ul className="activity">
                            {stats.activity.map((a, i) => (
                                <li key={i}><i style={{ background: a.color }} />
                                    <div><b>{a.title}</b><span>{a.sub}</span></div>
                                    <time>{timeAgo(a.t)}</time>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="Hozircha faollik yo'q" />}
                </div>
            </div>

            <div className="grid-3">
                <div className="card">
                    <div className="card-head"><h3>Kurslar bo'yicha guruhlar</h3></div>
                    {stats.byCourse.length ? (
                        <div className="donut-row">
                            <Donut items={stats.byCourse} total={groups.length} centerLabel="Guruh" />
                            <ul className="donut-legend">
                                {stats.byCourse.map((c, i) => (
                                    <li key={c.label}><i style={{ background: PALETTE[i % PALETTE.length] }} />{c.label}<b>{c.value}</b></li>
                                ))}
                            </ul>
                        </div>
                    ) : <Empty text="Guruh ochilgach, bu yerda ko'rinadi" />}
                </div>

                <div className="card">
                    <div className="card-head"><h3>Band o'qituvchilar</h3><button className="link" onClick={() => setPage('teachers')}>Hammasi →</button></div>
                    {stats.teacherLoad.length ? (
                        <ul className="rank">
                            {stats.teacherLoad.map((t, i) => (
                                <li key={t.id}><span className="rank-no">{i + 1}</span><span className="avatar">{initials(t.name)}</span>
                                    <div><b>{t.name}</b><span>{t.username}</span></div>
                                    <em>{t.count} guruh</em>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="O'qituvchi qo'shilmagan" />}
                </div>
            </div>
        </>
    );

    const renderPage = () => {
        if (page === 'dashboard') return renderDashboard();
        if (page === 'students') return (<>
            <PageHead title="O'quvchilar" sub={`Jami: ${students.length} ta`} action={<button className="btn primary" onClick={() => { setNewUser({ ...newUser, role: 'student' }); setModal('student'); }}><Plus size={17} /> O'quvchi qo'shish</button>} />
            <div className="card"><UserTable list={fStudents} role="student" /></div></>);
        if (page === 'teachers') return (<>
            <PageHead title="O'qituvchilar" sub={`Jami: ${teachers.length} ta`} action={<button className="btn primary" onClick={() => { setNewUser({ ...newUser, role: 'teacher' }); setModal('teacher'); }}><Plus size={17} /> O'qituvchi qo'shish</button>} />
            <div className="card"><UserTable list={fTeachers} role="teacher" /></div></>);
        if (page === 'courses') return (<>
            <PageHead title="Kurslar" sub={`Jami: ${courses.length} ta`} action={<button className="btn primary" onClick={() => setModal('course')}><Plus size={17} /> Kurs qo'shish</button>} />
            <div className="card"><div className="table-wrap"><table>
                <thead><tr><th>Kurs</th><th>Narxi (oyiga)</th><th>Guruhlar</th></tr></thead>
                <tbody>{fCourses.length ? fCourses.map(c => (
                    <tr key={c.id}><td><b>{c.name}</b></td><td>{money(c.price)} so'm</td><td className="muted">{groups.filter(g => g.course_id === c.id).length} ta</td></tr>
                )) : <tr><td colSpan="3"><Empty text={q ? 'Hech narsa topilmadi' : "Hozircha kurslar yo'q"} /></td></tr>}</tbody>
            </table></div></div></>);
        if (page === 'groups') return (<>
            <PageHead title="Guruhlar" sub={`Jami: ${groups.length} ta`} action={<button className="btn primary" onClick={() => setModal('group')}><Plus size={17} /> Guruh ochish</button>} />
            <div className="card"><GroupTable list={fGroups} /></div></>);
        return (<>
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
    };

    const isUserModal = modal === 'student' || modal === 'teacher';

    return (
        <div className="shell">
            <style>{CSS}</style>

            {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="brand"><div className="brand-logo"><GraduationCap size={26} /></div><div><b>SmartEdu</b><span>Learning Center</span></div></div>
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
                        <input placeholder={`Qidirish: ${current?.label.toLowerCase()}...`} value={query} onChange={e => setQuery(e.target.value)} />
                    </div>
                    <div className="profile"><span className="avatar lg">{initials(adminName)}</span>
                        <div><b>{adminName}</b><span>Administrator</span></div>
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

            {modal && (
                <div className="modal-bg" onClick={() => setModal(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-head">
                            <h3>{isUserModal ? (modal === 'student' ? "Yangi o'quvchi" : "Yangi o'qituvchi") : modal === 'course' ? 'Yangi kurs' : 'Yangi guruh'}</h3>
                            <button className="icon-btn" onClick={() => setModal(null)}><X size={18} /></button>
                        </div>

                        {isUserModal && (
                            <form className="form" onSubmit={createUser}>
                                <label>F.I.SH<input value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} required /></label>
                                <div className="two">
                                    <label>Login<input value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} required /></label>
                                    <label>Parol<input type="password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required /></label>
                                </div>
                                <button className="btn primary" disabled={busy}>Profilni yaratish</button>
                            </form>
                        )}

                        {modal === 'course' && (
                            <form className="form" onSubmit={createCourse}>
                                <label>Nomi<input placeholder="Masalan: Ingliz tili" value={newCourse.name} onChange={e => setNewCourse({ ...newCourse, name: e.target.value })} required /></label>
                                <label>Narxi (so'm, oyiga)<input type="number" value={newCourse.price} onChange={e => setNewCourse({ ...newCourse, price: e.target.value })} required /></label>
                                <button className="btn primary" disabled={busy}>Kursni qo'shish</button>
                            </form>
                        )}

                        {modal === 'group' && (
                            <form className="form" onSubmit={createGroup}>
                                <label>Guruh nomi<input placeholder="Masalan: EN-1" value={newGroup.name} onChange={e => setNewGroup({ ...newGroup, name: e.target.value })} required /></label>
                                <div className="two">
                                    <label>Kurs<select value={newGroup.course_id} onChange={e => setNewGroup({ ...newGroup, course_id: e.target.value })} required>
                                        <option value="">Tanlang</option>{courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                                    <label>O'qituvchi<select value={newGroup.teacher_id} onChange={e => setNewGroup({ ...newGroup, teacher_id: e.target.value })} required>
                                        <option value="">Tanlang</option>{teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
                                </div>
                                <div className="two">
                                    <label>Kunlar<input placeholder="Toq / Juft" value={newGroup.days} onChange={e => setNewGroup({ ...newGroup, days: e.target.value })} required /></label>
                                    <label>Boshlanish vaqti<input type="time" value={newGroup.start_time} onChange={e => setNewGroup({ ...newGroup, start_time: e.target.value })} required /></label>
                                </div>
                                <button className="btn primary" disabled={busy}>Guruhni yaratish</button>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {toast && <div className={`toast ${toast.type}`}>{toast.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}{toast.text}</div>}
        </div>
    );
}

const CSS = `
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

export default AdminDashboard;
