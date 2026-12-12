import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';
import { BASE_CSS as CSS } from './dashboardCss';
import { THEME_CSS } from './adminTheme';
import {
    LayoutDashboard, GraduationCap, Users, BookOpen, Layers, Settings, LogOut,
    Search, Plus, X, Key, Trash2, Clock, Menu, Wallet, CheckCircle2, AlertCircle, Lock, Shield, CalendarDays, Sun, Moon, ChevronDown, Activity, Server, RefreshCw, Database, Download, Eye, EyeOff, User, Monitor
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

const PALETTE = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa'];
const FULL_MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

const DAY_SETS = { toq: [1, 3, 5], juft: [2, 4, 6] };
function parseDays(str = '') {
    const s = String(str).toLowerCase();
    if (s.includes('har')) return [0, 1, 2, 3, 4, 5, 6];
    if (s.includes('toq')) return DAY_SETS.toq;
    if (s.includes('juft')) return DAY_SETS.juft;
    return [];
}
const toMin = (t) => { const [h, m] = String(t || '0:0').split(':'); return (+h || 0) * 60 + (+m || 0); };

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
                    <line x1={pl} x2={w - pr} y1={y(t)} y2={y(t)} style={{ stroke: 'var(--grid)' }} strokeDasharray="3 4" />
                    <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize="11" style={{ fill: 'var(--axis)' }}>{t}</text>
                </g>
            ))}
            {labels.map((l, i) => (
                <text key={l + i} x={x(i)} y={h - 8} textAnchor="middle" fontSize="11" style={{ fill: 'var(--axis)' }}>{l}</text>
            ))}
            {series.map(s => {
                const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
                return (
                    <g key={s.name}>
                        <path d={`${d} L${x(labels.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={s.color} opacity="0.12" />
                        <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        {s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.5" style={{ fill: 'var(--dot)' }} stroke={s.color} strokeWidth="2" />)}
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
            <circle cx="70" cy="70" r={r} fill="none" style={{ stroke: 'var(--grid)' }} strokeWidth="20" />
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
            <text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="700" style={{ fill: 'var(--strong)' }}>{total}</text>
            <text x="70" y="86" textAnchor="middle" fontSize="11" style={{ fill: 'var(--axis)' }}>{centerLabel}</text>
        </svg>
    );
}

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
    const [modal, setModal] = useState(null);
    const [returnTo, setReturnTo] = useState(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [toast, setToast] = useState(null);
    const [busy, setBusy] = useState(false);
    const [range, setRange] = useState(6);
    const [stuFilter, setStuFilter] = useState('all');
    const [pwConfirm, setPwConfirm] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [tFilter, setTFilter] = useState('all');
    const [cFilter, setCFilter] = useState('all');
    const [gFilter, setGFilter] = useState('all');
    const [acctOpen, setAcctOpen] = useState(false);
    const [apiMs, setApiMs] = useState(null);
    const [lastSync, setLastSync] = useState(null);
    const [nowTick, setNowTick] = useState(() => Date.now());
    const [theme, setTheme] = useState(() => {
        try { return localStorage.getItem('admin_theme') === 'day' ? 'day' : 'night'; } catch { return 'night'; }
    });
    const toggleTheme = () => {
        const next = theme === 'night' ? 'day' : 'night';
        setTheme(next);
        try { localStorage.setItem('admin_theme', next); } catch { /* ignore */ }
    };
    useEffect(() => { const id = setInterval(() => setNowTick(Date.now()), 60000); return () => clearInterval(id); }, []);

    const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'student' });
    const [newCourse, setNewCourse] = useState({ name: '', price: '', description: '' });
    const [newGroup, setNewGroup] = useState({ name: '', course_id: '', teacher_id: '', days: '', start_time: '' });
    const [pw, setPw] = useState({ old_password: '', new_password: '' });

    // JS orqali 100% harakatlanuvchi blur sharlari uchun ref'lar
    const orb1Ref = useRef(null);
    const orb2Ref = useRef(null);
    const orb3Ref = useRef(null);

    useEffect(() => {
        let frameId;
        const start = performance.now();
        const animate = (now) => {
            const t = (now - start) / 1000;
            if (orb1Ref.current) {
                const x = Math.sin(t * 0.45) * 180 + 90;
                const y = Math.cos(t * 0.35) * 120 + 60;
                orb1Ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            }
            if (orb2Ref.current) {
                const x = Math.cos(t * 0.4) * -190 - 80;
                const y = Math.sin(t * 0.3) * -130 - 50;
                orb2Ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            }
            if (orb3Ref.current) {
                const x = Math.sin(t * 0.5 + 1.5) * 160;
                const y = Math.cos(t * 0.45 + 1.5) * 140;
                orb3Ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            }
            frameId = requestAnimationFrame(animate);
        };
        frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, []);

    const token = localStorage.getItem('token');
    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    let adminName = 'Admin';
    try { adminName = JSON.parse(localStorage.getItem('user') || '{}')?.name || 'Admin'; } catch { /* ignore */ }

    const notify = (text, type = 'ok') => {
        setToast({ text, type });
        setTimeout(() => setToast(null), 3500);
    };

    const fetchData = useCallback(async () => {
        const t0 = performance.now();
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
            setApiMs(Math.round(performance.now() - t0));
            setLastSync(new Date());
            setLoadError('');
        } catch (error) {
            setLoadError(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    }, [headers]);

    useEffect(() => { fetchData(); }, [fetchData]);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') { setModal(null); setReturnTo(null); setSearchOpen(false); setAcctOpen(false); } };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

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
        if (ok) { setModal(returnTo); setReturnTo(null); setNewUser({ name: '', username: '', password: '', role: 'student' }); fetchData(); }
    };
    const createCourse = async (e) => {
        e.preventDefault();
        const ok = await run(() => axios.post(`${API}/admin/courses`, newCourse, { headers }),
            "Kurs qo'shildi", "Kurs qo'shishda xatolik");
        if (ok) { setModal(returnTo); setReturnTo(null); setNewCourse({ name: '', price: '', description: '' }); fetchData(); }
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
        if (np.trim().length < 3) return notify("Parol kamida 3 ta belgi bo'lsin", 'err');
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
        if (pw.new_password !== pwConfirm) return notify('Yangi parollar bir xil emas', 'err');
        if (pw.new_password === pw.old_password) return notify('Yangi parol eskisidan farq qilsin', 'err');
        const ok = await run(() => axios.post(`${API}/user/change-password`, pw, { headers }),
            "Parol o'zgardi, qaytadan kiring", "Parolni o'zgartirib bo'lmadi");
        if (ok) { localStorage.clear(); setTimeout(() => window.location.replace('/login'), 1200); }
    };
    const logout = () => { localStorage.clear(); window.location.replace('/'); };

    const stats = useMemo(() => {
        const now = new Date();
        const keys = Array.from({ length: 12 }, (_, i) => {
            const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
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
            ...students.map(s => ({ t: s.created_at, color: PALETTE[2], to: 'students', title: "Yangi o'quvchi qo'shildi", sub: s.username || s.name })),
            ...teachers.map(s => ({ t: s.created_at, color: PALETTE[1], to: 'teachers', title: "Yangi o'qituvchi qo'shildi", sub: s.username || s.name })),
            ...courses.map(s => ({ t: s.created_at, color: PALETTE[3], to: 'courses', title: "Yangi kurs qo'shildi", sub: s.name })),
            ...groups.map(s => ({ t: s.created_at, color: PALETTE[0], to: 'groups', title: 'Yangi guruh ochildi', sub: s.name })),
        ].filter(a => a.t).sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 6);
        return {
            labels: keys.map(k => MONTHS[k.m]).slice(-range),
            range: `${FULL_MONTHS[keys[12 - range].m]} — ${FULL_MONTHS[keys[11].m]}, ${keys[11].y}`,
            studentSeries: bucket(students).slice(-range),
            teacherSeries: bucket(teachers).slice(-range),
            studentSpark: bucket(students).slice(-6),
            teacherSpark: bucket(teachers).slice(-6),
            courseSpark: bucket(courses).slice(-6),
            groupSpark: bucket(groups).slice(-6),
            byCourse, teacherLoad, avgPrice, activity,
        };
    }, [students, teachers, courses, groups, range]);

    // Bugungi darslar (haqiqiy guruhlar jadvalidan)
    const todayLessons = useMemo(() => {
        const nd = new Date(nowTick);
        const dow = nd.getDay();
        const nowMin = nd.getHours() * 60 + nd.getMinutes();
        return groups
            .filter(g => parseDays(g.days).includes(dow))
            .map(g => {
                const st = toMin(g.start_time);
                const status = nowMin >= st + 90 ? 'done' : nowMin >= st ? 'live' : st - nowMin <= 60 ? 'soon' : 'later';
                return { id: g.id, time: String(g.start_time).slice(0, 5), st, name: g.name, sub: [g.course?.name, g.teacher?.name].filter(Boolean).join(' · '), status };
            })
            .sort((a, b) => a.st - b.st);
    }, [groups, nowTick]);
    const STATUS_TXT = { done: 'TUGAGAN', live: 'JARAYONDA', soon: 'TEZ ORADA', later: 'REJADA' };

    const q = query.trim().toLowerCase();
    const match = (...vals) => !q || vals.some(v => String(v ?? '').toLowerCase().includes(q));
    const fStudents = students.filter(s => match(s.name, s.username));
    const fTeachers = teachers.filter(s => match(s.name, s.username));
    const fCourses = courses.filter(c => match(c.name));
    const fGroups = groups.filter(g => match(g.name, g.course?.name, g.teacher?.name, g.days));

    const FULL = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
    const nowD = new Date();
    const today = `${nowD.getDate()}-${FULL[nowD.getMonth()].toLowerCase()}, ${nowD.getFullYear()}`;
    const current = MENU.find(m => m.id === page);

    const go = (id, text = '') => { setPage(id); setQuery(text); setSidebarOpen(false); setSearchOpen(false); };
    const closeModal = () => { setModal(null); setReturnTo(null); };
    const counts = { students: students.length, teachers: teachers.length, courses: courses.length, groups: groups.length };

    const hitGroups = !q ? [] : [
        { id: 'students', label: "O'quvchilar", icon: GraduationCap, color: PALETTE[0], items: fStudents.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: x.username })) },
        { id: 'teachers', label: "O'qituvchilar", icon: Users, color: PALETTE[1], items: fTeachers.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: x.username })) },
        { id: 'courses', label: 'Kurslar', icon: BookOpen, color: PALETTE[3], items: fCourses.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: `${money(x.price)} so'm` })) },
        { id: 'groups', label: 'Guruhlar', icon: Layers, color: PALETTE[2], items: fGroups.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: x.course?.name || '' })) },
    ].filter(g => g.items.length);
    const globalSearch = page === 'dashboard' || page === 'settings';
    const onSearchKey = (e) => {
        if (e.key === 'Enter' && globalSearch && hitGroups.length) go(hitGroups[0].id, query.trim());
        if (e.key === 'Escape') { setQuery(''); setSearchOpen(false); e.currentTarget.blur(); }
    };

    const StatCard = ({ icon: Icon, tint, label, value, series, color, to }) => (
        <div className="card stat clickable" role="button" tabIndex={0} onClick={() => go(to)} onKeyDown={e => e.key === 'Enter' && go(to)}>
            <div className="stat-top">
                <div className="stat-icon" style={{ background: tint, color }}><Icon size={22} /></div>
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
                            <td>{g.course?.name ? <button className="linkish" onClick={() => go('courses', g.course.name)}>{g.course.name}</button> : '-'}</td>
                            <td>{g.teacher?.name ? <button className="linkish" onClick={() => go('teachers', g.teacher.name)}>{g.teacher.name}</button> : '-'}</td>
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
            <PageHead title={`Xush kelibsiz, ${adminName}!`} sub="O'quv markazingizda bugun nima bo'layotgani." action={<div className="date-pill"><CalendarDays size={14} /> {today}</div>} />
            <div className="grid-4">
                <StatCard to="students" icon={GraduationCap} tint="rgba(56,189,248,0.14)" color={PALETTE[0]} label="O'quvchilar" value={students.length} series={stats.studentSpark} />
                <StatCard to="teachers" icon={Users} tint="rgba(129,140,248,0.14)" color={PALETTE[1]} label="O'qituvchilar" value={teachers.length} series={stats.teacherSpark} />
                <StatCard to="groups" icon={Layers} tint="rgba(52,211,153,0.14)" color={PALETTE[2]} label="Guruhlar" value={groups.length} series={stats.groupSpark} />
                <StatCard to="courses" icon={Wallet} tint="rgba(251,191,36,0.14)" color={PALETTE[3]} label="O'rtacha kurs narxi" value={`${money(stats.avgPrice)} so'm`} series={stats.courseSpark} />
            </div>

            <div className="grid-main">
                <div className="card">
                    <div className="card-head">
                        <div>
                            <h3>Oxirgi {range === 12 ? '12 oy' : `${range} oy`}da qo'shilganlar</h3>
                            <small className="mono-sub">{stats.range}</small>
                        </div>
                        <div className="tabs">
                            {[[3, '3 oy'], [6, '6 oy'], [12, '1 yil']].map(([v, l]) => (
                                <button key={v} className={range === v ? 'on' : ''} onClick={() => setRange(v)}>{l}</button>
                            ))}
                        </div>
                    </div>
                    <div className="legend"><span><i style={{ background: PALETTE[0] }} />O'quvchilar</span><span><i style={{ background: PALETTE[1] }} />O'qituvchilar</span></div>
                    <LineChart labels={stats.labels} series={[
                        { name: "O'quvchilar", color: PALETTE[0], values: stats.studentSeries },
                        { name: "O'qituvchilar", color: PALETTE[1], values: stats.teacherSeries },
                    ]} />
                </div>

                <div className="card">
                    <div className="card-head"><h3>Tezkor amallar</h3></div>
                    <div className="quick">
                        <button onClick={() => { setNewUser({ ...newUser, role: 'student' }); setModal('student'); }}><span style={{ background: 'rgba(56,189,248,0.14)', color: PALETTE[0] }}><GraduationCap size={22} /></span>O'quvchi qo'shish</button>
                        <button onClick={() => { setNewUser({ ...newUser, role: 'teacher' }); setModal('teacher'); }}><span style={{ background: 'rgba(129,140,248,0.14)', color: PALETTE[1] }}><Users size={22} /></span>O'qituvchi qo'shish</button>
                        <button onClick={() => setModal('course')}><span style={{ background: 'rgba(251,191,36,0.14)', color: PALETTE[3] }}><BookOpen size={22} /></span>Kurs qo'shish</button>
                        <button onClick={() => setModal('group')}><span style={{ background: 'rgba(52,211,153,0.14)', color: PALETTE[2] }}><Layers size={22} /></span>Guruh ochish</button>
                    </div>
                </div>

            </div>

            <div className="grid-2">
                <div className="card">
                    <div className="card-head"><div><h3>Bugungi jadval</h3></div><span className="count-chip">{todayLessons.length} ta dars</span></div>
                    {todayLessons.length ? (
                        <ul className="sched">
                            {todayLessons.map(l => (
                                <li key={l.id} className="clickable" onClick={() => go('groups', l.name)}>
                                    <time>{l.time}</time>
                                    <div><b>{l.name}</b><span>{l.sub}</span></div>
                                    <em className={`st ${l.status}`}>{STATUS_TXT[l.status]}</em>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="Bugun darslar yo'q" />}
                </div>

                <div className="card">
                    <div className="card-head"><h3>Tizim holati</h3><button className="link" onClick={() => go('settings')}>Sozlamalar →</button></div>
                    <div className="mon">
                        <div><Server size={18} /><span>Server</span><b className={loadError ? 'bad' : 'good'}>{loadError ? 'Ulanmagan' : 'Ulangan'}</b></div>
                        <div><Activity size={18} /><span>API javob vaqti</span><b>{apiMs !== null ? `${apiMs} ms` : '—'}</b></div>
                        <div><Database size={18} /><span>Jami yozuvlar</span><b>{students.length + teachers.length + courses.length + groups.length}</b></div>
                        <div><RefreshCw size={18} /><span>Oxirgi yangilanish</span><b>{lastSync ? lastSync.toTimeString().slice(0, 5) : '—'}</b></div>
                    </div>
                </div>
            </div>

            <div className="grid-1">
                <div className="card">
                    <div className="card-head"><h3>So'nggi faollik</h3></div>
                    {stats.activity.length ? (
                        <ul className="activity">
                            {stats.activity.map((a, i) => (
                                <li key={i} className="clickable" onClick={() => go(a.to, a.sub)}><i style={{ background: a.color }} />
                                    <div><b>{a.title}</b><span>{a.sub}</span></div>
                                    <time>{timeAgo(a.t)}</time>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="Hozircha faollik yo'q" />}
                </div>
            </div>

            {groups.length > 0 && <div className="grid-3">
                <div className="card">
                    <div className="card-head"><h3>Kurslar bo'yicha guruhlar</h3></div>
                    {stats.byCourse.length ? (
                        <div className="donut-row">
                            <Donut items={stats.byCourse} total={groups.length} centerLabel="Guruh" />
                            <ul className="donut-legend">
                                {stats.byCourse.map((c, i) => (
                                    <li key={c.label} className="clickable" onClick={() => go('groups', c.label)}><i style={{ background: PALETTE[i % PALETTE.length] }} />{c.label}<b>{c.value}</b></li>
                                ))}
                            </ul>
                        </div>
                    ) : <Empty text="Guruh ochilgach, bu yerda ko'rinadi" />}
                </div>

                <div className="card">
                    <div className="card-head"><h3>Band o'qituvchilar</h3><button className="link" onClick={() => go('teachers')}>Hammasi →</button></div>
                    {stats.teacherLoad.length ? (
                        <ul className="rank">
                            {stats.teacherLoad.map((t, i) => (
                                <li key={t.id} className="clickable" onClick={() => go('teachers', t.name)}><span className="rank-no">{i + 1}</span><span className="avatar">{initials(t.name)}</span>
                                    <div><b>{t.name}</b><span>{t.username}</span></div>
                                    <em>{t.count} guruh</em>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="O'qituvchi qo'shilmagan" />}
                </div>
            </div>}
        </>
    );

    const renderPage = () => {
        if (page === 'dashboard') return renderDashboard();
        if (page === 'students') {
            const DAY = 86400000, nowT = Date.now(), nd = new Date(nowT);
            const age = (u) => u.created_at ? nowT - new Date(u.created_at).getTime() : Infinity;
            const thisMonth = (u) => { if (!u.created_at) return false; const d = new Date(u.created_at); return d.getMonth() === nd.getMonth() && d.getFullYear() === nd.getFullYear(); };
            const week = students.filter(u => age(u) <= 7 * DAY).length;
            const month = students.filter(thisMonth).length;
            const FILTERS = [['all', 'Barchasi', students.length], ['week', 'Oxirgi 7 kun', week], ['month', 'Shu oy', month]];
            const list = fStudents.filter(u => stuFilter === 'all' || (stuFilter === 'week' ? age(u) <= 7 * DAY : thisMonth(u)));
            const exportCsv = () => {
                const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
                const rows = [['ID', 'Ism', 'Login', "Qo'shilgan"], ...list.map(u => [`STU-${String(u.id).padStart(4, '0')}`, u.name, u.username, u.created_at || ''])];
                const blob = new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = 'oquvchilar.csv'; a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            };
            return (<>
                <PageHead title="O'quvchilar" sub={`Jami ${students.length} ta o'quvchi · ro'yxat va profillar nazorati`} action={<div className="head-actions">
                    <button className="btn ghost" onClick={exportCsv} disabled={!list.length}><Download size={16} /> Eksport (CSV)</button>
                    <button className="btn primary" onClick={() => { setNewUser({ ...newUser, role: 'student' }); setModal('student'); }}><Plus size={17} /> O'quvchi qo'shish</button></div>} />
                <div className="mini-stats">
                    <div className="card"><span className="ms-ico"><GraduationCap size={20} /></span><div><b>{students.length}</b><span>Jami o'quvchilar</span></div></div>
                    <div className="card"><span className="ms-ico g"><CheckCircle2 size={20} /></span><div><b>{month}</b><span>Shu oy qo'shilgan</span></div></div>
                    <div className="card"><span className="ms-ico v"><Clock size={20} /></span><div><b>{week}</b><span>Oxirgi 7 kunda</span></div></div>
                </div>
                <div className="card">
                    <div className="filter-bar">
                        <div className="seg">{FILTERS.map(([id, l, n]) => <button key={id} className={stuFilter === id ? 'on' : ''} onClick={() => setStuFilter(id)}>{l} <em>{n}</em></button>)}</div>
                        <div className="search mini"><Search size={15} /><input placeholder="Ism yoki login..." value={query} onChange={e => setQuery(e.target.value)} /></div>
                    </div>
                    <div className="table-wrap"><table>
                        <thead><tr><th>Ism</th><th>Login</th><th>Qo'shilgan</th><th className="right">Amallar</th></tr></thead>
                        <tbody>{list.length ? list.map(u => (
                            <tr key={u.id}>
                                <td><div className="person"><span className="avatar">{initials(u.name)}</span><div className="pn"><b>{u.name}</b><small>ID: STU-{String(u.id).padStart(4, '0')}</small></div></div></td>
                                <td className="muted">@{u.username}</td>
                                <td className="muted">{u.created_at ? timeAgo(u.created_at) : '-'}</td>
                                <td className="right">
                                    <button className="icon-btn warn" title="Parolni yangilash" onClick={() => resetPassword(u.id, 'student', u.name)}><Key size={15} /></button>
                                    <button className="icon-btn danger" title="O'chirish" onClick={() => deleteUser(u.id, 'student', u.name)}><Trash2 size={15} /></button>
                                </td>
                            </tr>
                        )) : <tr><td colSpan="4"><Empty text={q || stuFilter !== 'all' ? 'Hech narsa topilmadi' : "Hozircha o'quvchilar yo'q"} /></td></tr>}</tbody>
                    </table></div>
                </div></>);
        }
        const DAY = 86400000;
        const download = (name, rows) => {
            const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const blob = new Blob(['﻿' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
            const el = document.createElement('a');
            el.href = URL.createObjectURL(blob); el.download = name; el.click();
            setTimeout(() => URL.revokeObjectURL(el.href), 1000);
        };
        const miniStats = (items) => (
            <div className="mini-stats">{items.map(([Ic, cls, val, label], i) => (
                <div className="card" key={i}><span className={`ms-ico ${cls}`}><Ic size={20} /></span><div><b>{val}</b><span>{label}</span></div></div>
            ))}</div>
        );
        const filterBar = (filters, cur, setCur, ph) => (
            <div className="filter-bar">
                <div className="seg">{filters.map(([id, l, n]) => <button key={id} className={cur === id ? 'on' : ''} onClick={() => setCur(id)}>{l} <em>{n}</em></button>)}</div>
                <div className="search mini"><Search size={15} /><input placeholder={ph} value={query} onChange={e => setQuery(e.target.value)} /></div>
            </div>
        );
        const headBtns = (onExport, disabled, addLabel, onAdd) => (
            <div className="head-actions">
                <button className="btn ghost" onClick={onExport} disabled={disabled}><Download size={16} /> Eksport (CSV)</button>
                <button className="btn primary" onClick={onAdd}><Plus size={17} /> {addLabel}</button>
            </div>
        );
        const code = (pre, id) => `${pre}-${String(id).padStart(4, '0')}`;

        if (page === 'teachers') {
            const withCount = teachers.map(t => ({ ...t, n: groups.filter(g => g.teacher_id === t.id).length }));
            const busyN = withCount.filter(t => t.n > 0).length;
            const list = withCount.filter(t => match(t.name, t.username) && (tFilter === 'all' || (tFilter === 'busy' ? t.n > 0 : t.n === 0)));
            return (<>
                <PageHead title="O'qituvchilar" sub={`Jami ${teachers.length} ta o'qituvchi · guruh yuklamasi va faoliyat nazorati`}
                    action={headBtns(() => download('oqituvchilar.csv', [['ID', 'Ism', 'Login', 'Guruhlar', "Qo'shilgan"], ...list.map(t => [code('TCH', t.id), t.name, t.username, t.n, t.created_at || ''])]), !list.length, "O'qituvchi qo'shish", () => { setNewUser({ ...newUser, role: 'teacher' }); setModal('teacher'); })} />
                {miniStats([[Users, '', teachers.length, "Jami o'qituvchilar"], [CheckCircle2, 'g', busyN, 'Guruhi bor ustozlar'], [Layers, 'v', groups.length, 'Jami guruhlar']])}
                <div className="card">
                    {filterBar([['all', 'Barchasi', teachers.length], ['busy', 'Guruhi bor', busyN], ['free', "Bo'sh", teachers.length - busyN]], tFilter, setTFilter, 'Ism yoki login...')}
                    <div className="table-wrap"><table>
                        <thead><tr><th>Ism</th><th>Login</th><th>Guruhlar</th><th>Qo'shilgan</th><th className="right">Amallar</th></tr></thead>
                        <tbody>{list.length ? list.map(u => (
                            <tr key={u.id}>
                                <td><div className="person"><span className="avatar">{initials(u.name)}</span><div className="pn"><b>{u.name}</b><small>ID: {code('TCH', u.id)}</small></div></div></td>
                                <td className="muted">@{u.username}</td>
                                <td>{u.n ? <button className="linkish" onClick={() => go('groups', u.name)}>{u.n} ta guruh →</button> : <span className="muted">0 ta</span>}</td>
                                <td className="muted">{u.created_at ? timeAgo(u.created_at) : '-'}</td>
                                <td className="right">
                                    <button className="icon-btn warn" title="Parolni yangilash" onClick={() => resetPassword(u.id, 'teacher', u.name)}><Key size={15} /></button>
                                    <button className="icon-btn danger" title="O'chirish" onClick={() => deleteUser(u.id, 'teacher', u.name)}><Trash2 size={15} /></button>
                                </td>
                            </tr>
                        )) : <tr><td colSpan="5"><Empty text={q || tFilter !== 'all' ? 'Hech narsa topilmadi' : "Hozircha o'qituvchilar yo'q"} /></td></tr>}</tbody>
                    </table></div>
                </div></>);
        }

        if (page === 'courses') {
            const rows = courses.map(c => {
                const gs = groups.filter(g => g.course_id === c.id);
                return { ...c, n: gs.length, tNames: [...new Set(gs.map(g => g.teacher?.name).filter(Boolean))] };
            });
            const withG = rows.filter(c => c.n > 0).length;
            const list = rows.filter(c => match(c.name) && (cFilter === 'all' || (cFilter === 'with' ? c.n > 0 : c.n === 0)));
            return (<>
                <PageHead title="Kurslar" sub={`Jami ${courses.length} ta kurs · oylik narxlar va guruhlar taqsimoti`}
                    action={headBtns(() => download('kurslar.csv', [['ID', 'Kurs', "Narxi (so'm)", 'Guruhlar', "O'qituvchilar"], ...list.map(c => [code('CRS', c.id), c.name, c.price, c.n, c.tNames.join('; ')])]), !list.length, "Kurs qo'shish", () => setModal('course'))} />
                {miniStats([[BookOpen, '', courses.length, 'Jami kurslar'], [CheckCircle2, 'g', withG, 'Guruhi bor kurslar'], [Wallet, 'y', `${money(stats.avgPrice)} so'm`, "O'rtacha oylik narx"]])}
                <div className="card">
                    {filterBar([['all', 'Barchasi', courses.length], ['with', 'Guruhli', withG], ['none', 'Guruhsiz', courses.length - withG]], cFilter, setCFilter, 'Kurs nomi...')}
                    <div className="table-wrap"><table>
                        <thead><tr><th>Kurs</th><th>Narxi (oyiga)</th><th>Guruhlar</th><th>O'qituvchilar</th><th>Qo'shilgan</th></tr></thead>
                        <tbody>{list.length ? list.map(c => (
                            <tr key={c.id}>
                                <td><div className="person"><span className="avatar sq"><BookOpen size={16} /></span><div className="pn"><b>{c.name}</b><small>ID: {code('CRS', c.id)}</small></div></div></td>
                                <td><b>{money(c.price)} so'm</b></td>
                                <td>{c.n ? <button className="linkish" onClick={() => go('groups', c.name)}>{c.n} ta guruh →</button> : <span className="muted">0 ta</span>}</td>
                                <td className="muted">{c.tNames.length ? c.tNames.join(', ') : 'Tayinlanmagan'}</td>
                                <td className="muted">{c.created_at ? timeAgo(c.created_at) : '-'}</td>
                            </tr>
                        )) : <tr><td colSpan="5"><Empty text={q || cFilter !== 'all' ? 'Hech narsa topilmadi' : "Hozircha kurslar yo'q"} /></td></tr>}</tbody>
                    </table></div>
                </div></>);
        }

        if (page === 'groups') {
            const dow = new Date().getDay();
            const isToday = (g) => parseDays(g.days).includes(dow);
            const todayN = groups.filter(isToday).length;
            const toqN = groups.filter(g => String(g.days).toLowerCase().includes('toq')).length;
            const juftN = groups.filter(g => String(g.days).toLowerCase().includes('juft')).length;
            const list = groups.filter(g => match(g.name, g.course?.name, g.teacher?.name, g.days) && (gFilter === 'all' || (gFilter === 'today' ? isToday(g) : String(g.days).toLowerCase().includes(gFilter))));
            return (<>
                <PageHead title="Guruhlar" sub={`Jami ${groups.length} ta guruh · dars jadvali va o'qituvchilar nazorati`}
                    action={headBtns(() => download('guruhlar.csv', [['ID', 'Guruh', 'Kurs', "O'qituvchi", 'Kunlar', 'Vaqt'], ...list.map(g => [code('GRP', g.id), g.name, g.course?.name, g.teacher?.name, g.days, String(g.start_time).slice(0, 5)])]), !list.length, 'Guruh ochish', () => setModal('group'))} />
                {miniStats([[Layers, '', groups.length, 'Jami guruhlar'], [CalendarDays, 'g', todayN, 'Bugun darsi bor'], [BookOpen, 'y', new Set(groups.map(g => g.course_id)).size, 'Qamrab olingan kurslar']])}
                <div className="card">
                    {filterBar([['all', 'Barchasi', groups.length], ['today', 'Bugun', todayN], ['toq', 'Toq', toqN], ['juft', 'Juft', juftN]], gFilter, setGFilter, "Guruh, kurs yoki ustoz...")}
                    <div className="table-wrap"><table>
                        <thead><tr><th>Guruh</th><th>Kurs</th><th>O'qituvchi</th><th>Vaqt</th><th>Qo'shilgan</th></tr></thead>
                        <tbody>{list.length ? list.map(g => (
                            <tr key={g.id}>
                                <td><div className="person"><span className="avatar sq">{String(g.name).slice(0, 2).toUpperCase()}</span><div className="pn"><b>{g.name}</b><small>ID: {code('GRP', g.id)}</small></div></div></td>
                                <td>{g.course?.name ? <button className="linkish" onClick={() => go('courses', g.course.name)}>{g.course.name}</button> : '-'}</td>
                                <td>{g.teacher?.name ? <button className="linkish" onClick={() => go('teachers', g.teacher.name)}>{g.teacher.name}</button> : '-'}</td>
                                <td className="muted"><span className="chip"><Clock size={13} /> {g.days} · {String(g.start_time).slice(0, 5)}</span></td>
                                <td className="muted">{g.created_at ? timeAgo(g.created_at) : '-'}</td>
                            </tr>
                        )) : <tr><td colSpan="5"><Empty text={q || gFilter !== 'all' ? 'Hech narsa topilmadi' : "Hozircha guruhlar yo'q"} /></td></tr>}</tbody>
                    </table></div>
                </div></>);
        }
        const pv = pw.new_password;
        const score = (pv.length >= 6 ? 1 : 0) + (pv.length >= 10 ? 1 : 0) + (/[A-Z]/.test(pv) && /[a-z]/.test(pv) ? 1 : 0) + (/\d/.test(pv) && /[^A-Za-z0-9]/.test(pv) ? 1 : 0);
        const scoreTxt = !pv ? 'KUTILMOQDA' : ['JUDA ZAIF', 'ZAIF', "O'RTACHA", 'YAXSHI', 'KUCHLI'][score];
        const ua = navigator.userAgent;
        const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Brauzer';
        const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
        const pwType = showPw ? 'text' : 'password';
        return (<>
            <PageHead title="Sozlamalar" sub="Hisob xavfsizligi va tizim sozlamalari" />
            <div className="set-grid">
                <div className="card">
                    <div className="card-head"><div><h3><Lock size={17} /> Parolni o'zgartirish</h3><small className="mono-sub">Kirish kalitini muntazam yangilab turing</small></div></div>
                    <form onSubmit={changePassword} className="form">
                        <label>Eski parol<div className="pw-field"><input type={pwType} value={pw.old_password} onChange={e => setPw({ ...pw, old_password: e.target.value })} placeholder="Joriy parolni kiriting" required />
                            <button type="button" onClick={() => setShowPw(v => !v)} title="Ko'rsatish">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
                        <div className="two">
                            <label>Yangi parol<input type={pwType} minLength={3} value={pw.new_password} onChange={e => setPw({ ...pw, new_password: e.target.value })} placeholder="Kamida 3 ta belgi" required /></label>
                            <label>Parolni tasdiqlash<input type={pwType} value={pwConfirm} onChange={e => setPwConfirm(e.target.value)} placeholder="Yangi parolni takrorlang" required /></label>
                        </div>
                        <div className="strength"><span>PAROL KUCHI</span><b>{scoreTxt}</b></div>
                        <div className="meter">{[0, 1, 2, 3].map(i => <i key={i} className={i < score ? `on s${score}` : ''} />)}</div>
                        {pwConfirm && pv !== pwConfirm && <p className="hint bad">Parollar mos kelmayapti</p>}
                        <button className="btn primary" disabled={busy}>Parolni saqlash</button>
                        <p className="hint">Saqlangandan so'ng tizimdan chiqarilasiz va yangi parol bilan qayta kirasiz.</p>
                    </form>
                </div>

                <div className="set-col">
                    <div className="card">
                        <div className="card-head"><div><h3><User size={17} /> Administrator profili</h3><small className="mono-sub">Hisob ma'lumotlari</small></div></div>
                        <dl className="kv">
                            <div><dt>Ism</dt><dd>{adminName}</dd></div>
                            <div><dt>Rol</dt><dd>Administrator</dd></div>
                            <div><dt>Markaz</dt><dd>SmartEdu Learning Center</dd></div>
                        </dl>
                    </div>

                    <div className="card">
                        <div className="card-head"><div><h3><Monitor size={17} /> Joriy seans</h3><small className="mono-sub">Siz hozir ulangan qurilma</small></div><span className="count-chip">Faol</span></div>
                        <dl className="kv">
                            <div><dt>Qurilma</dt><dd>{browser}{os ? ` — ${os}` : ''}</dd></div>
                            <div><dt>Server</dt><dd className={loadError ? 'bad' : 'good'}>{loadError ? 'Ulanmagan' : `Ulangan${apiMs !== null ? ` · ${apiMs} ms` : ''}`}</dd></div>
                        </dl>
                        <button className="btn ghost wide" onClick={logout}><LogOut size={15} /> Tizimdan chiqish</button>
                    </div>

                    <div className="card">
                        <div className="card-head"><div><h3><Sun size={17} /> Ko'rinish</h3><small className="mono-sub">Interfeys mavzusi</small></div></div>
                        <div className="seg wide">
                            <button className={theme === 'night' ? 'on' : ''} onClick={() => theme !== 'night' && toggleTheme()}><Moon size={14} /> Tungi</button>
                            <button className={theme === 'day' ? 'on' : ''} onClick={() => theme !== 'day' && toggleTheme()}><Sun size={14} /> Kunduzgi</button>
                        </div>
                    </div>
                </div>
            </div></>);
    };

    const isUserModal = modal === 'student' || modal === 'teacher';

    return (
        <div className={`shell neo ${theme}`} style={{ position: 'relative', overflow: 'hidden' }}>
            <style>{THEME_CSS}</style>
            <style>{CSS}</style>
            <style>{`
                .shell.neo.night { background: #090e1a !important; }
                .shell.neo .main { background: transparent !important; position: relative; z-index: 2; }
                .shell.neo.night .sidebar { background: rgba(13, 19, 33, 0.55) !important; backdrop-filter: blur(22px); position: relative; z-index: 3; }
                .shell.neo.night .card { background: rgba(17, 24, 39, 0.45) !important; backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.09) !important; }
                .shell.neo.night .topbar { background: rgba(13, 19, 33, 0.45) !important; backdrop-filter: blur(20px); }
                .shell.neo .tag, .shell.neo .stat-code { display: none !important; }
            `}</style>

            {/* JS bilan harakatlanuvchi Moving Blur sharlari */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 1, overflow: 'hidden', pointerEvents: 'none' }}>
                <div
                    ref={orb1Ref}
                    style={{
                        position: 'absolute',
                        top: '0%',
                        left: '0%',
                        width: '450px',
                        height: '450px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(56,189,248,0.65) 0%, rgba(56,189,248,0) 70%)',
                        filter: 'blur(65px)',
                        willChange: 'transform',
                    }}
                />
                <div
                    ref={orb2Ref}
                    style={{
                        position: 'absolute',
                        bottom: '0%',
                        right: '0%',
                        width: '500px',
                        height: '500px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(129,140,248,0.6) 0%, rgba(129,140,248,0) 70%)',
                        filter: 'blur(75px)',
                        willChange: 'transform',
                    }}
                />
                <div
                    ref={orb3Ref}
                    style={{
                        position: 'absolute',
                        top: '30%',
                        left: '35%',
                        width: '380px',
                        height: '380px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(45,212,191,0.5) 0%, rgba(45,212,191,0) 70%)',
                        filter: 'blur(70px)',
                        willChange: 'transform',
                    }}
                />
            </div>

            {acctOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 2 }} onClick={() => setAcctOpen(false)} />}
            {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="brand"><div className="brand-logo"><Shield size={22} /></div><div><b>SmartEdu</b><span>Learning Center</span></div></div>
                <nav>
                    {MENU.map(m => (
                        <button key={m.id} className={page === m.id ? 'active' : ''} onClick={() => go(m.id)}>
                            <m.icon size={19} />{m.label}
                            {counts[m.id] !== undefined && <em className="nav-count">{counts[m.id]}</em>}
                        </button>
                    ))}
                </nav>
                <div className="acct-wrap">
                    <button className="acct" onClick={() => setAcctOpen(o => !o)}>
                        <span className="avatar lg">{initials(adminName)}</span>
                        <div><b>{adminName}</b><span>Administrator</span></div>
                        <ChevronDown size={16} />
                    </button>
                    {acctOpen && <div className="acct-menu">
                        <button onClick={() => { go('settings'); setAcctOpen(false); }}><Settings size={15} /> Sozlamalar</button>
                        <button onClick={() => { setAcctOpen(false); setLoading(true); fetchData(); }}><RefreshCw size={15} /> Yangilash</button>
                        <button className="out" onClick={logout}><LogOut size={15} /> Chiqish</button>
                    </div>}
                </div>
            </aside>

            <div className="main">
                <header className="topbar">
                    <button className="menu-btn" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
                    <div className="search"><Search size={17} />
                        <input
                            placeholder={globalSearch ? "Qidirish: o'quvchi, o'qituvchi, kurs, guruh..." : `Qidirish: ${current?.label.toLowerCase()}...`}
                            value={query}
                            onChange={e => { setQuery(e.target.value); setSearchOpen(true); }}
                            onFocus={() => setSearchOpen(true)}
                            onBlur={() => setSearchOpen(false)}
                            onKeyDown={onSearchKey}
                        />
                        {query && <button className="search-clear" title="Tozalash" onMouseDown={e => e.preventDefault()} onClick={() => setQuery('')}><X size={15} /></button>}
                        {globalSearch && searchOpen && q && (
                            <div className="search-pop" onMouseDown={e => e.preventDefault()}>
                                {hitGroups.length ? hitGroups.map(g => (
                                    <div key={g.id} className="sp-group">
                                        <div className="sp-title"><g.icon size={13} color={g.color} /> {g.label}</div>
                                        {g.items.map(it => (
                                            <button key={it.key} className="sp-item" onClick={() => go(g.id, it.title)}>
                                                <b>{it.title}</b><span>{it.sub}</span>
                                            </button>
                                        ))}
                                    </div>
                                )) : <div className="sp-empty">Hech narsa topilmadi</div>}
                            </div>
                        )}
                    </div>
                    <button className={`sys-pill ${loadError ? 'err' : loading ? 'wait' : 'ok'}`} title="Ma'lumotlarni yangilash" onClick={() => { setLoading(true); fetchData(); }}><i />{loadError ? 'Ulanish xatosi' : loading ? 'Ulanmoqda' : 'Tizim faol'}</button>
                    <button className="theme-btn" onClick={toggleTheme} title="Mavzuni almashtirish">
                        {theme === 'night' ? <Moon size={15} /> : <Sun size={15} />}{theme === 'night' ? 'Tungi' : 'Kunduzgi'}
                    </button>
                    <div className="profile clickable" title="Sozlamalar" onClick={() => go('settings')}>
                        <div><b>SmartEdu</b><span>O'quv markazi</span></div><ChevronDown size={15} />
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
                <div className="modal-bg" onClick={closeModal}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-head">
                            <h3>{isUserModal ? (modal === 'student' ? "Yangi o'quvchi" : "Yangi o'qituvchi") : modal === 'course' ? 'Yangi kurs' : 'Yangi guruh'}</h3>
                            <button className="icon-btn" onClick={closeModal}><X size={18} /></button>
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
                                {(!courses.length || !teachers.length) && (
                                    <div className="need">
                                        <b>Guruh ochish uchun avval kerak:</b>
                                        <div className="need-row">
                                            {!courses.length && <button type="button" className="btn ghost" onClick={() => { setReturnTo('group'); setModal('course'); }}><Plus size={15} /> Kurs qo'shish</button>}
                                            {!teachers.length && <button type="button" className="btn ghost" onClick={() => { setReturnTo('group'); setNewUser({ ...newUser, role: 'teacher' }); setModal('teacher'); }}><Plus size={15} /> O'qituvchi qo'shish</button>}
                                        </div>
                                    </div>
                                )}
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
                                <button className="btn primary" disabled={busy || !courses.length || !teachers.length}>Guruhni yaratish</button>
                            </form>
                        )}
                    </div>
                </div>
            )}

            {toast && <div className={`toast ${toast.type}`}>{toast.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}{toast.text}</div>}
        </div>
    );
}

export default AdminDashboard;
