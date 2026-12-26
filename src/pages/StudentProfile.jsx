import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';
import {
    LayoutDashboard, BookOpen, Layers, CalendarDays, Settings, LogOut, Search, Menu, Clock, User, CheckCircle2,
    AlertCircle, Lock, GraduationCap, PlayCircle, Palette, X, Eye, EyeOff, Sparkles, ChevronRight, ChevronDown,
    RefreshCw, Maximize, Keyboard, Copy, Phone, Mail, MapPin, Globe, Clock3, Send, Monitor, Building2,
    SlidersHorizontal, Zap, Activity, CalendarCheck
} from 'lucide-react';
import { BASE_CSS } from './dashboardCss';
import { THEME_CSS } from './adminTheme';
import { THEMES_CSS } from './themeTokens';
import { WEEK, DAY_NAME, COLORS, MONTHS, initials, hhmm, toMin, fmtMin, endTime, parseDays, greeting, EXTRA_CSS } from './panelKit';
import { ALL_THEMES, THEMES, useThemeKit, ThemeBg, ThemeGallery } from './themeKit';

import { API, endSession } from '../api';
import './mobile.css';

const MENU = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'courses', label: 'Kurslar', icon: BookOpen },
    { id: 'groups', label: 'Guruhlar', icon: Layers },
    { id: 'timetable', label: 'Dars jadvali', icon: CalendarDays },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
];
const STUDENT_DEFAULTS = { showNext: true, showWeek: true, showToday: true, showCourses: true, autoRefresh: 0, lessonMin: 90, motion: true, hud: true, accent: 'theme', density: 'comfortable' };
const money = (n) => new Intl.NumberFormat('uz-UZ').format(n || 0);
const fmtDate = (iso) => {
    if (!iso) return '-';
    const d = new Date(iso);
    return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
};

function StudentProfile() {
    const kit = useThemeKit(API);
    const { prefs, setPref, company, themeId, active, applyTheme, cycleTheme, setPreview, shellClass, shellStyle } = kit;
    const on = (k) => (prefs[k] === undefined ? STUDENT_DEFAULTS[k] : prefs[k]) !== false;
    const lessonMin = Number(prefs.lessonMin) || 90;
    const autoRefresh = Number(prefs.autoRefresh) || 0;

    const [courses, setCourses] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [apiMs, setApiMs] = useState(null);
    const [lastSync, setLastSync] = useState(null);
    const [page, setPage] = useState('dashboard');
    const [query, setQuery] = useState('');
    const [searchOpen, setSearchOpen] = useState(false);
    const [courseFilter, setCourseFilter] = useState('all');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [modal, setModal] = useState(null);
    const [toast, setToast] = useState(null);
    const [busy, setBusy] = useState(false);
    const [pw, setPw] = useState({ old_password: '', new_password: '' });
    const [pwConfirm, setPwConfirm] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [now, setNow] = useState(() => new Date());
    const [acctOpen, setAcctOpen] = useState(false);
    const [coOpen, setCoOpen] = useState(false);
    const acctRef = useRef(null);
    const coRef = useRef(null);
    const searchRef = useRef(null);

    const token = localStorage.getItem('token');
    const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);
    let me = {};
    try { me = JSON.parse(localStorage.getItem('user') || '{}') || {}; } catch { /* ignore */ }
    const name = me.name || "O'quvchi";
    const notify = (text, type = 'ok') => { setToast({ text, type }); setTimeout(() => setToast(null), 3500); };

    const fetchData = useCallback(async () => {
        const t0 = performance.now();
        try {
            const [c, g] = await Promise.all([
                axios.get(`${API}/courses`, { headers }),
                axios.get(`${API}/groups`, { headers }),
            ]);
            setCourses(Array.isArray(c.data) ? c.data : []);
            setGroups(Array.isArray(g.data) ? g.data : []);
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
    useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t); }, []);
    useEffect(() => {
        if (!autoRefresh) return undefined;
        const id = setInterval(fetchData, autoRefresh * 60000);
        return () => clearInterval(id);
    }, [autoRefresh, fetchData]);
    useEffect(() => {
        if (!acctOpen && !coOpen) return undefined;
        const onDown = (e) => {
            if (acctOpen && acctRef.current && !acctRef.current.contains(e.target)) setAcctOpen(false);
            if (coOpen && coRef.current && !coRef.current.contains(e.target)) setCoOpen(false);
        };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('touchstart', onDown);
        return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('touchstart', onDown); };
    }, [acctOpen, coOpen]);
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') { setModal(null); setPreview(null); setSearchOpen(false); setAcctOpen(false); setCoOpen(false); }
            const tag = (e.target.tagName || '').toLowerCase();
            if (['input', 'textarea', 'select'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [setPreview]);

    const go = (id, text = '') => { setAcctOpen(false); setCoOpen(false); setPage(id); setQuery(text); setSidebarOpen(false); setSearchOpen(false); };
    const closeModal = () => { setModal(null); setPreview(null); };
    const logout = async () => { await endSession(); ['token', 'role', 'user'].forEach(k => localStorage.removeItem(k)); window.location.replace('/'); };
    const resetPrefs = () => Object.entries(STUDENT_DEFAULTS).forEach(([k, v]) => setPref(k, v));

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

    // Hozircha o'quvchi guruhga biriktirilmagan (backendda bu bog'lanish yo'q) — markazning barcha guruhlari ko'rsatiladi
    const lessons = useMemo(() => groups.flatMap((g, gi) =>
        parseDays(g.days).map(d => ({ day: d, group: g, color: COLORS[gi % COLORS.length] }))
    ), [groups]);
    const todayNo = now.getDay();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const todayLessons = lessons.filter(l => l.day === todayNo).sort((a, b) => toMin(a.group.start_time) - toMin(b.group.start_time));
    const stateOf = (l) => {
        const s = toMin(l.group.start_time), e = s + lessonMin;
        if (nowMin >= e) return { k: 'done', label: "O'tdi" };
        if (nowMin >= s) return { k: 'live', label: 'Hozir', pct: Math.min(100, Math.round(((nowMin - s) / lessonMin) * 100)) };
        return { k: 'wait', label: 'Kutilmoqda' };
    };
    const upcoming = useMemo(() => {
        let best = null;
        for (let off = 0; off < 8; off++) {
            const day = (todayNo + off) % 7;
            lessons.filter(l => l.day === day).forEach(l => {
                const minsFromNow = off * 1440 + toMin(l.group.start_time) - nowMin;
                if (minsFromNow + lessonMin <= 0) return;
                if (!best || minsFromNow < best.minsFromNow) best = { l, minsFromNow, off, day };
            });
            if (best) break;
        }
        return best;
    }, [lessons, todayNo, nowMin, lessonMin]);
    const upText = (u) => {
        if (u.minsFromNow <= 0) return 'Hozir davom etmoqda';
        if (u.off === 0) return `${fmtMin(u.minsFromNow)}dan so'ng`;
        if (u.off === 1) return `Ertaga, ${hhmm(u.l.group.start_time)}`;
        return `${DAY_NAME[u.day]}, ${hhmm(u.l.group.start_time)}`;
    };

    const q = query.trim().toLowerCase();
    const has = (...vals) => !q || vals.some(v => String(v ?? '').toLowerCase().includes(q));
    const fCourses = courses.filter(c => has(c.name, c.description));
    const fGroups = groups.filter(g => (courseFilter === 'all' || String(g.course_id) === String(courseFilter)) && has(g.name, g.course?.name, g.teacher?.name, g.days));
    const courseChips = [...new Map(groups.filter(g => g.course).map(g => [g.course_id, g.course.name])).entries()];
    const globalSearch = page !== 'courses' && page !== 'groups';
    const hitCourses = globalSearch && q ? courses.filter(c => has(c.name, c.description)).slice(0, 4) : [];
    const hitGroups = globalSearch && q ? groups.filter(g => has(g.name, g.course?.name, g.teacher?.name, g.days)).slice(0, 4) : [];
    const dateText = `${now.getDate()}-${MONTHS[now.getMonth()]}, ${now.getFullYear()}`;
    const T = ALL_THEMES.find(t => t.id === themeId) || THEMES[0];

    const Empty = ({ text }) => <div className="empty">{text}</div>;
    const PageHead = ({ title, sub, action }) => (
        <div className="page-head"><div><h1>{title}</h1><p>{sub}</p></div>{action}</div>
    );
    const Stat = ({ icon: Icon, tint, color, label, value, to }) => (
        <button className="card stat stat-link" onClick={() => go(to)}>
            <div className="stat-top">
                <div className="stat-icon" style={{ background: tint, color }}><Icon size={26} /></div>
                <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>
            </div>
        </button>
    );
    const Toggle = ({ k, title, hint }) => (
        <label className="opt"><div><b>{title}</b>{hint && <span>{hint}</span>}</div>
            <input type="checkbox" className="sw" checked={on(k)} onChange={e => setPref(k, e.target.checked)} /></label>
    );

    const CourseCards = ({ list }) => (
        list.length ? (
            <div className="course-grid">
                {list.map((c, i) => {
                    const n = groups.filter(g => g.course_id === c.id).length;
                    const col = COLORS[i % COLORS.length];
                    return (
                        <div key={c.id} className="card course" style={{ borderTop: `4px solid ${col}` }}>
                            <div className="course-ic" style={{ background: col + '26', color: col }}><BookOpen size={22} /></div>
                            <h4>{c.name}</h4>
                            <p>{c.description || "Kurs haqida qisqacha tavsif hozircha yo'q."}</p>
                            <div className="course-foot"><b>{money(c.price)} so'm<small> / oyiga</small></b><span className="chip">{n} guruh</span></div>
                        </div>
                    );
                })}
            </div>
        ) : <Empty text={q ? 'Hech narsa topilmadi' : "Hozircha kurslar yo'q"} />
    );

    const renderDashboard = () => (<>
        <PageHead title={`${greeting(now.getHours())}, ${name.split(' ')[0]}!`} sub="O'quv markazimizdagi kurslar va darslar bilan tanishing." action={<div className="date-pill">{dateText}</div>} />

        {on('showNext') && (upcoming ? (
            <div className={`tn-hero${upcoming.minsFromNow <= 0 ? ' live' : ''}`}>
                <span className="tn-ic"><PlayCircle size={30} /></span>
                <div className="tn-main">
                    <small>{upcoming.minsFromNow <= 0 ? 'Hozir markazda dars' : 'Markazdagi keyingi dars'}</small>
                    <b>{upcoming.l.group.name}</b>
                    <span>{upcoming.l.group.course?.name || ''}{upcoming.l.group.teacher?.name ? ` · ${upcoming.l.group.teacher.name}` : ''}</span>
                </div>
                <div className="tn-time"><time>{hhmm(upcoming.l.group.start_time)}</time><em>{upText(upcoming)}</em></div>
            </div>
        ) : groups.length ? <div className="tn-hero idle"><Sparkles size={26} /><div className="tn-main"><b>Bu hafta boshqa dars yo'q</b><span>Dam oling!</span></div></div> : null)}

        <div className="grid-main">
            <div className="card profile-card">
                <span className="avatar xl">{initials(name)}</span>
                <div>
                    <h3>{name}</h3>
                    <p>O'quvchi</p>
                    <div className="meta">
                        <span><User size={15} /> Email: <b>{me.email || '-'}</b></span>
                        <span><CalendarDays size={15} /> Qo'shilgan: <b>{fmtDate(me.created_at)}</b></span>
                    </div>
                </div>
            </div>
            <div className="grid-2s">
                <Stat to="courses" icon={BookOpen} tint="rgba(167,139,250,.16)" color={COLORS[1]} label="Mavjud kurslar" value={courses.length} />
                <Stat to="groups" icon={Layers} tint="rgba(52,211,153,.16)" color={COLORS[2]} label="Ochiq guruhlar" value={groups.length} />
            </div>
        </div>

        {on('showWeek') && (
            <div className="card tn-week">
                <div className="card-head"><h3>Bu hafta markazda</h3><button className="link" onClick={() => go('timetable')}>Jadval <ChevronRight size={14} /></button></div>
                <div className="wk">
                    {WEEK.map(w => {
                        const n = lessons.filter(l => l.day === w.d).length;
                        return (
                            <button key={w.d} className={`wk-day${w.d === todayNo ? ' today' : ''}`} onClick={() => go('timetable')}>
                                <b>{w.short}</b><span>{n ? `${n} dars` : '—'}</span>
                                <i>{Array.from({ length: Math.min(n, 4) }, (_, k) => <u key={k} />)}</i>
                            </button>
                        );
                    })}
                </div>
            </div>
        )}

        <div className="grid-3">
            {on('showToday') && (
                <div className="card">
                    <div className="card-head"><h3>Bugun markazda</h3></div>
                    {todayLessons.length ? (
                        <ul className="tl">
                            {todayLessons.map((l, i) => {
                                const st = stateOf(l);
                                return (
                                    <li key={i} className={st.k}>
                                        <span className="tl-dot" style={{ background: l.color }} />
                                        <div className="tl-body"><b>{l.group.name}</b><span>{l.group.course?.name || '-'}{l.group.teacher?.name ? ` · ${l.group.teacher.name}` : ''}</span>
                                            {st.k === 'live' && <div className="tl-bar"><i style={{ width: `${st.pct}%` }} /></div>}
                                        </div>
                                        <div className="tl-side"><time><Clock size={12} /> {hhmm(l.group.start_time)}</time><em className={`st ${st.k}`}>{st.label}</em></div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : <Empty text="Bugun darslar yo'q" />}
                </div>
            )}
            {on('showCourses') && (
                <div className="card">
                    <div className="card-head"><h3><GraduationCap size={18} /> Kurslarimiz</h3><button className="link" onClick={() => go('courses')}>Hammasi →</button></div>
                    {courses.length ? (
                        <ul className="rank">
                            {courses.slice(0, 5).map((c, i) => (
                                <li key={c.id}><span className="avatar" style={{ background: COLORS[i % COLORS.length] + '26', color: COLORS[i % COLORS.length] }}>{initials(c.name)}</span>
                                    <div><b>{c.name}</b><span>{groups.filter(g => g.course_id === c.id).length} guruh</span></div>
                                    <em>{money(c.price)} so'm</em>
                                </li>
                            ))}
                        </ul>
                    ) : <Empty text="Hozircha kurslar yo'q" />}
                </div>
            )}
        </div>
    </>);

    const renderCourses = () => (<>
        <PageHead title="Kurslar" sub={`Jami: ${courses.length} ta`} />
        <CourseCards list={fCourses} />
    </>);

    const renderGroups = () => (<>
        <PageHead title="Guruhlar" sub={`Jami: ${groups.length} ta`} />
        {courseChips.length > 1 && (
            <div className="fchips">
                <button className={courseFilter === 'all' ? 'on' : ''} onClick={() => setCourseFilter('all')}>Barchasi</button>
                {courseChips.map(([id, nm]) => <button key={id} className={String(courseFilter) === String(id) ? 'on' : ''} onClick={() => setCourseFilter(id)}>{nm}</button>)}
            </div>
        )}
        {fGroups.length ? (
            <div className="gcards">
                {fGroups.map((g) => {
                    const col = COLORS[groups.indexOf(g) % COLORS.length];
                    const ds = parseDays(g.days);
                    return (
                        <div key={g.id} className="card gcard" style={{ '--gc': col }}>
                            <div className="gc-top"><span className="avatar lg" style={{ background: col + '26', color: col }}>{initials(g.name)}</span>
                                <div><b>{g.name}</b><span>{g.course?.name || '-'}</span></div></div>
                            <div className="gc-days">{WEEK.map(w => <i key={w.d} className={ds.includes(w.d) ? 'on' : ''}>{w.short}</i>)}</div>
                            <div className="gc-foot">
                                <span className="chip"><Clock size={13} /> {hhmm(g.start_time)}</span>
                                <span className="chip"><User size={13} /> {g.teacher?.name || '-'}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        ) : <div className="card"><Empty text={q || courseFilter !== 'all' ? 'Hech narsa topilmadi' : "Hozircha guruhlar yo'q"} /></div>}
    </>);

    const renderTimetable = () => (<>
        <PageHead title="Dars jadvali" sub={`Markazdagi haftalik jadval · bitta dars ${lessonMin} daqiqa`} action={<div className="date-pill">{DAY_NAME[todayNo]}</div>} />
        <div className="tt">
            {WEEK.map(w => {
                const list = lessons.filter(l => l.day === w.d && has(l.group.name, l.group.course?.name, l.group.teacher?.name)).sort((a, b) => toMin(a.group.start_time) - toMin(b.group.start_time));
                return (
                    <div key={w.d} className={`tt-col ${w.d === todayNo ? 'today' : ''}`}>
                        <div className="tt-head"><b>{w.short}</b><span>{w.name}</span></div>
                        {list.length ? list.map((l, i) => {
                            const st = w.d === todayNo ? stateOf(l) : null;
                            return (
                                <div key={i} className={`tt-item${st ? ` ${st.k}` : ''}`} style={{ borderColor: l.color, background: l.color + '1c' }}>
                                    <b>{hhmm(l.group.start_time)} <small>– {endTime(l.group.start_time, lessonMin)}</small></b>
                                    <span>{l.group.name}</span><em>{l.group.course?.name}{l.group.teacher?.name ? ` · ${l.group.teacher.name}` : ''}</em>
                                    {st && <u className={`st ${st.k}`}>{st.label}</u>}
                                </div>
                            );
                        }) : <div className="tt-none">Dars yo'q</div>}
                    </div>
                );
            })}
        </div></>);

    const renderSettings = () => (<>
        <PageHead title="Sozlamalar" sub="Panel va platforma sozlamalari" action={<button className="btn ghost" onClick={resetPrefs}><RefreshCw size={15} /> Asl holatga qaytarish</button>} />
        <div className="set-grid">
            <div className="set-col">
                <div className="card">
                    <div className="card-head"><div><h3><Layers size={17} /> Platforma</h3><small className="mono-sub">O'quv markazi ma'lumotlari</small></div></div>
                    <dl className="kv">
                        <div><dt>Markaz</dt><dd>{company.name}</dd></div>
                        {company.tagline && <div><dt>Yo'nalish</dt><dd>{company.tagline}</dd></div>}
                    </dl>
                    <div className="form">
                        <label>Dars davomiyligi (daqiqa)
                            <select value={lessonMin} onChange={e => setPref('lessonMin', Number(e.target.value))}>
                                {[45, 60, 90, 120].map(m => <option key={m} value={m}>{m} daqiqa</option>)}
                            </select>
                        </label>
                        <button type="button" className="btn ghost wide" onClick={() => setCoOpen(true)}><Building2 size={15} /> Kompaniya ma'lumotlari</button>
                        <p className="hint">Dars davomiyligi darsning qachon TUGAGANI ("O'tdi") belgilanishini aniqlaydi.</p>
                    </div>
                </div>
                <div className="card">
                    <div className="card-head"><div><h3><Activity size={17} /> Ma'lumotlar</h3><small className="mono-sub">Yangilanish va ulanish</small></div></div>
                    <div className="form">
                        <label>Avtomatik yangilash
                            <select value={autoRefresh} onChange={e => setPref('autoRefresh', Number(e.target.value))}>
                                <option value={0}>O'chirilgan</option><option value={1}>Har 1 daqiqada</option><option value={5}>Har 5 daqiqada</option><option value={15}>Har 15 daqiqada</option>
                            </select>
                        </label>
                    </div>
                    <dl className="kv">
                        <div><dt>Server</dt><dd className={loadError ? 'bad' : 'good'}>{loadError ? 'Ulanmagan' : `Ulangan${apiMs !== null ? ` · ${apiMs} ms` : ''}`}</dd></div>
                        <div><dt>Kurslar / guruhlar</dt><dd>{courses.length} / {groups.length}</dd></div>
                        <div><dt>Oxirgi yangilanish</dt><dd>{lastSync ? lastSync.toTimeString().slice(0, 8) : '—'}</dd></div>
                    </dl>
                    <button className="btn ghost wide" onClick={() => { setLoading(true); fetchData(); }}><RefreshCw size={15} /> Hozir yangilash</button>
                </div>
            </div>
            <div className="set-col">
                <div className="card">
                    <div className="card-head"><div><h3><SlidersHorizontal size={17} /> Dashboard bo'limlari</h3><small className="mono-sub">Nimalar ko'rinishini tanlang</small></div></div>
                    <div className="opts">
                        <Toggle k="showNext" title="Keyingi dars" hint="Tepadagi katta kartochka" />
                        <Toggle k="showWeek" title="Bu hafta" hint="Kunlar bo'yicha darslar soni" />
                        <Toggle k="showToday" title="Bugun markazda" hint="Holat va jarayon bilan" />
                        <Toggle k="showCourses" title="Kurslarimiz" hint="Qisqa ro'yxat" />
                    </div>
                </div>
                <div className="card">
                    <div className="card-head"><div><h3><Zap size={17} /> Effektlar</h3><small className="mono-sub">Animatsiyalar va fon</small></div></div>
                    <div className="opts">
                        <Toggle k="motion" title="Animatsiyalar" hint="Sahifa o'tishi, harakatlanuvchi fon" />
                        <Toggle k="hud" title="Kiber HUD fon" hint="Faqat Kiber mavzuda ko'rinadi" />
                    </div>
                    <button className="btn ghost wide" style={{ marginTop: 12 }} onClick={() => setModal('themes')}><Palette size={15} /> Mavzular va ranglar</button>
                </div>
            </div>
        </div></>);

    const renderProfile = () => {
        const pv = pw.new_password;
        const score = (pv.length >= 6 ? 1 : 0) + (pv.length >= 10 ? 1 : 0) + (/[A-Z]/.test(pv) && /[a-z]/.test(pv) ? 1 : 0) + (/\d/.test(pv) && /[^A-Za-z0-9]/.test(pv) ? 1 : 0);
        const scoreTxt = !pv ? 'KUTILMOQDA' : ['JUDA ZAIF', 'ZAIF', "O'RTACHA", 'YAXSHI', 'KUCHLI'][score];
        const ua = navigator.userAgent;
        const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Brauzer';
        const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
        const pwType = showPw ? 'text' : 'password';
        return (<>
            <PageHead title="Profil sozlamalari" sub="Hisob xavfsizligi va parol" />
            <div className="set-grid">
                <div className="card">
                    <div className="card-head"><div><h3><Lock size={17} /> Parolni o'zgartirish</h3><small className="mono-sub">Kirish kalitini yangilang</small></div></div>
                    <form onSubmit={changePassword} className="form">
                        <label>Eski parol<div className="pw-field"><input type={pwType} value={pw.old_password} onChange={e => setPw({ ...pw, old_password: e.target.value })} required />
                            <button type="button" onClick={() => setShowPw(v => !v)} title="Ko'rsatish">{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
                        <div className="two">
                            <label>Yangi parol<input type={pwType} minLength={8} value={pw.new_password} onChange={e => setPw({ ...pw, new_password: e.target.value })} required /></label>
                            <label>Parolni tasdiqlash<input type={pwType} value={pwConfirm} onChange={e => setPwConfirm(e.target.value)} required /></label>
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
                        <div className="card-head"><div><h3><User size={17} /> O'quvchi profili</h3><small className="mono-sub">Hisob ma'lumotlari</small></div></div>
                        <dl className="kv">
                            <div><dt>Ism</dt><dd>{name}</dd></div>
                            <div><dt>Email</dt><dd>{me.email || '—'}</dd></div>
                            <div><dt>Rol</dt><dd>O'quvchi</dd></div>
                            <div><dt>Qo'shilgan</dt><dd>{fmtDate(me.created_at)}</dd></div>
                            <div><dt>Markaz</dt><dd>{company.name}{company.tagline ? ` · ${company.tagline}` : ''}</dd></div>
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
                </div>
            </div></>);
    };

    const renderCompany = () => {
        const FIELDS = [['phone', 'Telefon', Phone], ['email', 'Elektron pochta', Mail], ['address', 'Manzil', MapPin], ['website', 'Veb-sayt', Globe], ['hours', 'Ish vaqti', Clock3], ['telegram', 'Telegram', Send], ['instagram', 'Instagram', Send]];
        const filled = FIELDS.filter(([k]) => company[k]);
        const card = [company.name, company.tagline, ...filled.map(([k, l]) => `${l}: ${company[k]}`)].join('\n');
        return (
            <div className="co-body">
                <div className="co-hero">
                    <span className="co-logo big">{company.logo ? <img src={company.logo} alt="" /> : (company.name || 'S').slice(0, 1).toUpperCase()}</span>
                    <div className="co-names"><b style={{ fontSize: 18 }}>{company.name}</b><span style={{ color: 'var(--t-text2)' }}>{company.tagline}</span></div>
                </div>
                <div className="co-stats">
                    {[[BookOpen, courses.length, 'Kurslar'], [Layers, groups.length, 'Guruhlar'], [CalendarCheck, todayLessons.length, 'Bugun'], [CalendarDays, lessons.length, 'Haftalik']].map(([Ic, n, l]) => (
                        <div key={l}><Ic size={16} /><b>{n}</b><span>{l}</span></div>
                    ))}
                </div>
                {filled.length ? (
                    <dl className="kv">{filled.map(([k, l, Ic]) => <div key={k}><dt><Ic size={13} /> {l}</dt><dd>{company[k]}</dd></div>)}</dl>
                ) : <p className="hint">Markaz kontaktlari hali kiritilmagan. Ularni administrator qo'shadi.</p>}
                <div className="co-actions">
                    <button className="btn ghost" onClick={() => { try { navigator.clipboard.writeText(card); notify('Kontakt nusxalandi'); } catch { notify("Nusxalab bo'lmadi", 'err'); } }}><Copy size={15} /> Kontaktni nusxalash</button>
                    <button className="btn primary" onClick={() => setCoOpen(false)}>Tayyor</button>
                </div>
            </div>
        );
    };

    const renderPage = () => ({ dashboard: renderDashboard, courses: renderCourses, groups: renderGroups, timetable: renderTimetable, settings: renderSettings, profile: renderProfile }[page] || renderDashboard)();
    const current = MENU.find(m => m.id === page) || { label: 'Profil sozlamalari' };

    return (
        <div className={shellClass} style={shellStyle}>
            <style>{THEME_CSS}</style><style>{BASE_CSS}</style><style>{THEMES_CSS}</style>
            <style>{`
                .shell.neo .main { background: transparent !important; position: relative; z-index: 2; }
                .shell.neo:not(.cyber) .tag, .shell.neo:not(.cyber) .stat-code { display: none !important; }
            `}</style>
            <style>{EXTRA_CSS}</style>

            <ThemeBg kit={kit} />

            {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="brand"><div className="brand-logo">{company.logo ? <img src={company.logo} alt="" /> : <LayoutDashboard size={22} />}</div><div><b>{company.name}</b><span>{company.tagline || "O'quvchi paneli"}</span></div></div>
                <nav>
                    {MENU.map(m => (
                        <button key={m.id} className={page === m.id ? 'active' : ''} onClick={() => go(m.id)}>
                            <m.icon size={19} />{m.label}
                            {m.id === 'courses' && courses.length > 0 && <em className="nav-count">{courses.length}</em>}
                            {m.id === 'groups' && groups.length > 0 && <em className="nav-count">{groups.length}</em>}
                        </button>
                    ))}
                </nav>
                <div className="acct-wrap" ref={acctRef}>
                    <button className="acct" onClick={() => setAcctOpen(o => !o)} aria-expanded={acctOpen}>
                        <span className="avatar lg">{initials(name)}</span>
                        <div><b>{name}</b><span>O'quvchi</span></div>
                        <ChevronDown size={16} className={acctOpen ? 'flip' : ''} />
                    </button>
                    {acctOpen && <div className="acct-menu">
                        <div className="am-head"><span className="avatar lg">{initials(name)}</span>
                            <div><b>{name}</b><span>{loadError ? 'Server ulanmagan' : lastSync ? `Yangilangan: ${lastSync.toTimeString().slice(0, 5)}` : "O'quvchi"}</span></div></div>
                        <div className="am-label">Mavzu</div>
                        <div className="am-dots">{kit.allowedThemes.map(t => <button key={t.id} title={t.label} className={themeId === t.id ? 'on' : ''} style={{ background: `linear-gradient(135deg, ${t.dot[0]} 50%, ${t.dot[1]} 50%)` }} onClick={(e) => applyTheme(t.id, e)} />)}</div>
                        <button className="am-more" onClick={() => { setAcctOpen(false); setModal('themes'); }}><Palette size={14} /> Barcha mavzular va ranglar…</button>
                        <div className="am-sep" />
                        <button onClick={() => go('profile')}><User size={15} /> Profil sozlamalari</button>
                        <button onClick={() => { setAcctOpen(false); setCoOpen(true); }}><Building2 size={15} /> Kompaniya ma'lumotlari</button>
                        <button onClick={() => go('profile')}><Lock size={15} /> Parolni o'zgartirish</button>
                        <button onClick={() => { setAcctOpen(false); setLoading(true); fetchData(); }}><RefreshCw size={15} /> Ma'lumotlarni yangilash</button>
                        <button onClick={() => { setAcctOpen(false); try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch { /* ignore */ } }}><Maximize size={15} /> To'liq ekran</button>
                        <button onClick={() => { setAcctOpen(false); setModal('help'); }}><Keyboard size={15} /> Tezkor tugmalar</button>
                        <div className="am-sep" />
                        <button className="out" onClick={logout}><LogOut size={15} /> Chiqish</button>
                    </div>}
                </div>
            </aside>

            <div className="main">
                <header className="topbar">
                    <button className="menu-btn" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
                    <div className="search"><Search size={17} />
                        <input ref={searchRef}
                            placeholder={globalSearch ? 'Qidirish: kurs, guruh, o\'qituvchi... ( / )' : `Qidirish: ${current.label.toLowerCase()}...`}
                            value={query}
                            onChange={e => { setQuery(e.target.value); setSearchOpen(true); }}
                            onFocus={() => setSearchOpen(true)} onBlur={() => setSearchOpen(false)}
                            onKeyDown={e => { if (e.key === 'Enter' && globalSearch) { if (hitCourses[0]) go('courses', hitCourses[0].name); else if (hitGroups[0]) go('groups', hitGroups[0].name); } }} />
                        {query && <button className="search-clear" title="Tozalash" onMouseDown={e => e.preventDefault()} onClick={() => setQuery('')}><X size={15} /></button>}
                        {globalSearch && searchOpen && q && (
                            <div className="search-pop" onMouseDown={e => e.preventDefault()}>
                                {hitCourses.length > 0 && (
                                    <div className="sp-group"><div className="sp-title"><BookOpen size={13} /> Kurslar</div>
                                        {hitCourses.map(c => <button key={c.id} className="sp-item" onClick={() => go('courses', c.name)}><b>{c.name}</b><span>{money(c.price)} so'm</span></button>)}</div>
                                )}
                                {hitGroups.length > 0 && (
                                    <div className="sp-group"><div className="sp-title"><Layers size={13} /> Guruhlar</div>
                                        {hitGroups.map(g => <button key={g.id} className="sp-item" onClick={() => go('groups', g.name)}><b>{g.name}</b><span>{g.course?.name || '-'} · {g.days} · {hhmm(g.start_time)}</span></button>)}</div>
                                )}
                                {!hitCourses.length && !hitGroups.length && <div className="sp-empty">Hech narsa topilmadi</div>}
                            </div>
                        )}
                    </div>
                    <button className={`sys-pill ${loadError ? 'err' : loading ? 'wait' : 'ok'}`} title="Ma'lumotlarni yangilash" onClick={() => { setLoading(true); fetchData(); }}><i />{loadError ? 'Ulanish xatosi' : loading ? 'Ulanmoqda' : 'Tizim faol'}</button>
                    <button className="theme-btn" onClick={cycleTheme} title="Mavzuni almashtirish"><T.icon size={15} />{T.short}</button>
                    <div className="co-wrap" ref={coRef}>
                        <button className="profile company-chip" title="Kompaniya ma'lumotlari" onClick={() => { setAcctOpen(false); setCoOpen(o => !o); }} aria-expanded={coOpen}>
                            <span className="co-logo">{company.logo ? <img src={company.logo} alt="" /> : (company.name || 'S').slice(0, 1).toUpperCase()}</span>
                            <div><b>{company.name}</b><span>Kompaniya</span></div><ChevronDown size={15} />
                        </button>
                        {coOpen && <div className="co-pop">{renderCompany()}</div>}
                    </div>
                </header>

                <main className="content">
                    {loadError && (
                        <div className="banner"><AlertCircle size={18} /> Ma'lumotlarni yuklab bo'lmadi: {loadError}
                            <button onClick={fetchData}>Qayta urinish</button></div>
                    )}
                    {loading ? <div className="loading"><div className="spinner" />Yuklanmoqda... (server uyg'onishi 1 daqiqagacha olishi mumkin)</div> : <div key={page} className="page-anim">{renderPage()}</div>}
                    {!loading && active === 'cyber' && prefs.motion && <div key={`sw-${page}`} className="cy-sweep" aria-hidden="true" />}
                </main>
            </div>

            {modal && (
                <div className={`modal-bg${modal === 'themes' ? ' themes-bg' : ''}`} onClick={closeModal}>
                    <div className={`modal${modal === 'themes' ? ' themes-modal' : ''}`} onClick={e => e.stopPropagation()}>
                        <div className="modal-head">
                            <h3>{modal === 'themes' ? 'Mavzular' : 'Tezkor tugmalar'}</h3>
                            <button className="icon-btn" onClick={closeModal}><X size={18} /></button>
                        </div>
                        {modal === 'themes' && <ThemeGallery kit={kit} />}
                        {modal === 'help' && (
                            <dl className="kv keys">
                                <div><dt>Qidiruvga o'tish</dt><dd><kbd>/</kbd></dd></div>
                                <div><dt>Qidiruvdan natijaga o'tish</dt><dd><kbd>Enter</kbd></dd></div>
                                <div><dt>Oyna / qidiruv / menyuni yopish</dt><dd><kbd>Esc</kbd></dd></div>
                                <div><dt>Mavzuni almashtirish</dt><dd><kbd>T</kbd></dd></div>
                            </dl>
                        )}
                    </div>
                </div>
            )}

            {toast && <div className={`toast ${toast.type}`}>{toast.type === 'ok' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}{toast.text}</div>}
        </div>
    );
}

export default StudentProfile;
