import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
import axios from 'axios';
import { BASE_CSS as CSS } from './dashboardCss';
import { THEME_CSS } from './adminTheme';
import { THEMES_CSS } from './themeTokens';
import { readCachedCompany, cacheCompany, fetchCompany, saveCompany, inkFor, shrinkLogo } from './company';
import {
    LayoutDashboard, GraduationCap, Users, BookOpen, Layers, Settings, LogOut,
    Search, Music, Plus, X, Key, Trash2, Clock, Menu, Wallet, CheckCircle2, AlertCircle, Lock, Shield, CalendarDays, Sun, Moon, ChevronDown, Activity, Server, RefreshCw, Database, Download, Eye, EyeOff, User, Monitor, Zap, Sparkles, Contrast, Palette, Check, Maximize, Keyboard, Copy, SlidersHorizontal, Building2, Phone, Mail, MapPin, Globe, Clock3, Send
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

const DEFAULT_PREFS = { center: 'SmartEdu', range: 6, showCharts: true, showSchedule: true, showMonitor: true, showActivity: true, showRank: true, motion: true, hud: true, lessonMin: 90, autoRefresh: 0, customBg: '#1c2a3a', customAccent: '#ff8a3d', accent: 'theme', density: 'comfortable', tagline: 'Learning Center', company: { phone: '', email: '', address: '', website: '', hours: '', telegram: '', instagram: '' } };
const THEMES = [
    { id: 'dark', label: 'Graphite', short: 'Tungi', tag: 'Sokin va chuqur qora', icon: Moon, group: 'work', hex: '#7c93ff', dot: ['#10131a', '#7c93ff'] },
    { id: 'light', label: 'Porcelain', short: 'Kunduzgi', tag: 'Iliq va toza yorug\'lik', icon: Sun, group: 'work', hex: '#4f46e5', dot: ['#ffffff', '#4f46e5'] },
    { id: 'midnight', label: 'Midnight', short: 'Midnight', tag: 'Chinakam qora, amber aksent', icon: Contrast, group: 'work', hex: '#f5a524', dot: ['#000000', '#f5a524'] },
    { id: 'music', label: 'Musiqa', short: 'Musiqa', tag: 'Equalizer, bas urishi va neon', icon: Music, group: 'fun', hex: '#ff4fd8', dot: ['#12041f', '#ff4fd8'] },
    { id: 'daftar', label: 'Daftar', short: 'Daftar', tag: 'Katakli daftar, qo\'lyozma, qalam izlari', icon: BookOpen, group: 'fun', hex: '#2f54d6', dot: ['#fffef8', '#2f54d6'] },
    { id: 'doska', label: 'Doska', short: 'Doska', tag: 'Maktab doskasi ranglari', icon: BookOpen, group: 'work', hex: '#f2e8a0', dot: ['#1f3a30', '#f2e8a0'] },
    { id: 'custom', label: "O'zim tanlayman", short: 'RGB', tag: 'Fon va aksentni o\'zingiz belgilang', icon: Palette, group: 'work', hex: '#ff8a3d', dot: ['#1c2a3a', '#ff8a3d'] },
    { id: 'cyber', label: 'Cyber', short: 'Kiber', tag: 'Neon HUD va harakatli fon', icon: Zap, group: 'fun', hex: '#22e5ff', dot: ['#030a26', '#22e5ff'] },
];
const AUTO_THEME = { id: 'auto', label: 'Kompaniya', short: 'Kompaniya', tag: 'Brend rangi · qurilmaga moslashadi', icon: Building2, group: 'work', hex: '#7c93ff', dot: ['#0b0d11', '#f3f1ec'] };
const ALL_THEMES = [AUTO_THEME, ...THEMES];
const hx = (h) => { const n = parseInt((h || '#000000').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (a) => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hx(a), y = hx(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = hx(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
// Foydalanuvchi tanlagan fon + aksentdan to'liq token to'plamini yasaydi
const customVars = (bg, ac) => {
    const dark = lum(bg) < 0.55;
    const up = dark ? '#ffffff' : '#000000';
    const surf = dark ? mix(bg, '#ffffff', 0.06) : mix(bg, '#ffffff', 0.7);
    return {
        '--t-bg': bg, '--t-glow': 'transparent', '--t-side': dark ? mix(bg, '#000000', 0.18) : mix(bg, '#ffffff', 0.45),
        '--t-surf': surf, '--t-surf2': mix(surf, up, 0.04), '--t-hover': mix(surf, up, 0.09),
        '--t-line': dark ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.09)', '--t-line2': dark ? 'rgba(255,255,255,.17)' : 'rgba(0,0,0,.17)',
        '--t-text': dark ? '#f1f4f9' : '#171b22', '--t-text2': dark ? '#a9b3c4' : '#545d6e', '--t-text3': dark ? '#78839a' : '#838c9c',
        '--t-accent': ac, '--t-ink': lum(ac) > 0.6 ? '#10131a' : '#ffffff',
        '--t-good': dark ? '#4ade80' : '#15803d', '--t-warn': dark ? '#fbbf24' : '#b45309', '--t-bad': dark ? '#fb7185' : '#b91c1c',
        '--t-shadow': '0 1px 0 rgba(255,255,255,.04) inset', '--t-blur': '0px',
    };
};
const ACCENTS = [
    { id: 'theme', label: 'Kompaniya rangi' },
    { id: 'blue', label: "Ko'k", hex: '#3b82f6', ink: '#ffffff' },
    { id: 'violet', label: 'Binafsha', hex: '#8b5cf6', ink: '#ffffff' },
    { id: 'emerald', label: 'Zumrad', hex: '#10b981', ink: '#04130d' },
    { id: 'teal', label: 'Tirkuz', hex: '#14b8a6', ink: '#03201c' },
    { id: 'rose', label: 'Atirgul', hex: '#f43f5e', ink: '#ffffff' },
    { id: 'amber', label: 'Amber', hex: '#f59e0b', ink: '#1b1100' },
];
const ORBS = [
    { x: 0.15, y: 0.2, ax: 0.35, ay: 0.3, sx: 0.55, sy: 0.42, ph: 0, size: 560, c: '34,211,238', a: 0.55 },
    { x: 0.85, y: 0.8, ax: 0.38, ay: 0.3, sx: 0.48, sy: 0.6, ph: 2, size: 620, c: '59,91,255', a: 0.6 },
    { x: 0.5, y: 0.5, ax: 0.4, ay: 0.38, sx: 0.7, sy: 0.52, ph: 4, size: 480, c: '255,59,107', a: 0.38 },
    { x: 0.8, y: 0.15, ax: 0.3, ay: 0.25, sx: 0.62, sy: 0.74, ph: 1, size: 420, c: '45,255,196', a: 0.4 },
    { x: 0.2, y: 0.85, ax: 0.3, ay: 0.25, sx: 0.5, sy: 0.66, ph: 3, size: 440, c: '125,92,255', a: 0.45 },
];
const CYBER_PAL = ['#22e5ff', '#4f7dff', '#2effc4', '#ff4d6d', '#ff8a5c', '#a78bfa'];
const SOFT_PAL = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa'];
const PALETTE = ['#38bdf8', '#818cf8', '#34d399', '#fbbf24', '#f87171', '#a78bfa'];
const FULL_MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

const DAY_SETS = { toq: [1, 3, 5], juft: [2, 4, 6] };
function parseDays(str = '') {
    const s = String(str).toLowerCase();
    if (s.includes('har')) return [0, 1, 2, 3, 4, 5, 6];
    if (s.includes('toq')) return DAY_SETS.toq;
    if (s.includes('juft')) return DAY_SETS.juft;
    const names = { du: 1, dush: 1, se: 2, sesh: 2, ch: 3, chor: 3, pa: 4, pay: 4, ju: 5, jum: 5, sh: 6, shan: 6 };
    const set = new Set();
    s.split(/[^a-z']+/).forEach(w => {
        if (!w) return;
        if (names[w]) { set.add(names[w]); return; }
        const k = Object.keys(names).find(x => x.length >= 3 && w.startsWith(x));
        if (k) set.add(names[k]);
    });
    return [...set];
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


// Kiber mavzu uchun orqa fon: o'zimiz chizgan sci-fi HUD (globus, halqalar, o'lchagichlar). Hammasi SVG, animatsiyali.
const HUD_BARS = Array.from({ length: 30 }, (_, i) => ({ h: 8 + Math.abs(Math.sin(i * 1.7) * 26) + (i % 5) * 3, d: (i * 0.13) % 2 }));
const hexPts = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => `${(cx + r * Math.cos(Math.PI / 3 * i)).toFixed(1)},${(cy + r * Math.sin(Math.PI / 3 * i)).toFixed(1)}`).join(' ');
const arcPath = (cx, cy, r, a0, a1) => {
    const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
};

// Globus uchun soddalashtirilgan kontinentlar (markaz = Atlantika: chapda Amerika, o'ngda Afrika va Yevropa), mahalliy koordinatalar
const CONT = [
    'M-14,-44 L8,-50 L36,-48 L62,-42 L76,-30 L74,-8 L100,6 L82,28 L70,54 L48,86 L30,80 L20,56 L8,32 L-2,18 L-20,12 L-32,-6 L-30,-26 Z', // Afrika
    'M-22,-52 L-4,-58 L22,-56 L40,-62 L58,-58 L54,-78 L30,-96 L4,-92 L-14,-80 L-26,-64 Z', // Yevropa
    'M-98,-2 L-72,-18 L-46,-2 L-50,26 L-60,52 L-70,88 L-84,72 L-88,42 L-100,14 Z', // Janubiy Amerika
    'M-112,-46 L-84,-72 L-50,-64 L-44,-38 L-62,-24 L-82,-22 L-100,-14 Z', // Shimoliy Amerika
    'M64,-38 L112,-34 L112,-96 L72,-100 L56,-70 Z', // Osiyo
];
const WORLD_EXTRA = [
    'M118,50 L146,44 L152,70 L128,78 Z', // Avstraliya
    'M84,-6 L104,-10 L96,22 Z', // Hindiston
];
const NET_NODES = [[-18, -10], [8, -22], [20, 4], [-6, 16], [-24, 12], [4, -2]];

function CyberHud() {
    return (
        <svg className="cy-hud" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice">
            <defs>
                <radialGradient id="gl" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#0b3a9c" stopOpacity=".55" /><stop offset="1" stopColor="#020821" stopOpacity="0" /></radialGradient>
                <pattern id="hx" width="12" height="10.4" patternUnits="userSpaceOnUse"><polygon points="6,0.6 11,3.3 11,8.1 6,10.4 1,8.1 1,3.3" fill="none" stroke="#2effc4" strokeWidth=".7" /></pattern>
                <pattern id="dt" width="5.5" height="5.5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#2effc4" /></pattern>
                <clipPath id="gclip"><circle cx="500" cy="350" r="108" /></clipPath>
            </defs>

            {/* Markaziy globus */}
            <circle cx="500" cy="350" r="250" fill="url(#gl)" />
            <g clipPath="url(#gclip)">
                <circle cx="500" cy="350" r="108" fill="#041a55" fillOpacity=".7" />
                <g className="hud-drift" transform="translate(500 350)">
                    {CONT.map((d, i) => <path key={i} d={d} fill="url(#hx)" stroke="#2effc4" strokeWidth="1.3" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 3px rgba(46,255,196,.6))' }} />)}
                    {CONT.map((d, i) => <path key={`f${i}`} d={d} fill="rgba(46,255,196,.1)" />)}
                </g>
            </g>
            <circle cx="500" cy="350" r="108" fill="none" stroke="#22e5ff" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 8px #22e5ff)' }} />
            {[0, 1, 2].map(i => <ellipse key={i} className="hud-meridian" style={{ animationDelay: `${-i * 2.6}s` }} cx="500" cy="350" rx="108" ry="108" fill="none" stroke="rgba(34,229,255,.45)" strokeWidth="1" />)}
            {[-70, -35, 0, 35, 70].map(dy => <ellipse key={dy} cx="500" cy={350 + dy} rx={Math.sqrt(108 * 108 - dy * dy)} ry="9" fill="none" stroke="rgba(34,229,255,.22)" strokeWidth=".8" />)}

            {/* Halqalar */}
            <g className="hud-spin" style={{ transformOrigin: '500px 350px' }}>
                <circle cx="500" cy="350" r="135" fill="none" stroke="rgba(34,229,255,.4)" strokeWidth="1.2" strokeDasharray="2 6" />
                <path d={arcPath(500, 350, 135, -30, 40)} fill="none" stroke="#22e5ff" strokeWidth="3" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 6px #22e5ff)' }} />
            </g>
            <g className="hud-spin-rev" style={{ transformOrigin: '500px 350px' }}>
                <circle cx="500" cy="350" r="160" fill="none" stroke="rgba(79,125,255,.5)" strokeWidth="6" strokeDasharray="1.5 7" />
                <path d={arcPath(500, 350, 160, 150, 215)} fill="none" stroke="#ff4d6d" strokeWidth="3" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 6px #ff4d6d)' }} />
            </g>
            <path d={arcPath(500, 350, 190, 195, 345)} fill="none" stroke="#ff4d6d" strokeWidth="9" strokeDasharray="2.5 6" opacity=".85" className="hud-pulse" />
            <path d={arcPath(500, 350, 232, 150, 210)} fill="none" stroke="#2effc4" strokeWidth="2" opacity=".7" />
            <path d={arcPath(500, 350, 232, 330, 390)} fill="none" stroke="#2effc4" strokeWidth="2" opacity=".7" />

            {/* Katta qizil yoy + uchidagi nuqtalar */}
            <path d={arcPath(500, 350, 300, 162, 378)} fill="none" stroke="#ff4d6d" strokeWidth="2.5" style={{ filter: 'drop-shadow(0 0 8px #ff4d6d)' }} />
            {[162, 378].map(a => <circle key={a} cx={500 + 300 * Math.cos(a * Math.PI / 180)} cy={350 + 300 * Math.sin(a * Math.PI / 180)} r="6" fill="#ff4d6d" className="hud-pulse" style={{ filter: 'drop-shadow(0 0 8px #ff4d6d)' }} />)}
            <path d={arcPath(500, 350, 330, 110, 160)} fill="none" stroke="rgba(79,125,255,.5)" strokeWidth="5" />
            <path d={arcPath(500, 350, 330, 20, 70)} fill="none" stroke="rgba(79,125,255,.5)" strokeWidth="5" />
            {[0, 1, 2, 3].map(i => <circle key={i} cx={460 + i * 27} cy="62" r="9" fill="none" stroke="rgba(34,229,255,.5)" strokeWidth="1.2" />)}

            {/* Tepa-chap: kichik tarmoq globusi */}
            <g transform="translate(95 95)">
                <circle r="52" fill="none" stroke="rgba(79,125,255,.55)" strokeWidth="2" strokeDasharray="1 5" />
                <circle r="40" fill="none" stroke="#22e5ff" strokeWidth="1.2" />
                <g className="hud-spin"><path d={arcPath(0, 0, 47, 200, 330)} fill="none" stroke="#ff4d6d" strokeWidth="4" strokeLinecap="round" /></g>
                <circle r="26" fill="url(#hx)" stroke="#2effc4" strokeWidth="1.2" />
                <g stroke="rgba(34,229,255,.8)" strokeWidth=".8" className="hud-flicker">
                    {NET_NODES.map((p, i) => NET_NODES.slice(i + 1).map((q, j) => (i + j) % 2 === 0 ? <line key={`${i}-${j}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} /> : null))}
                </g>
                {NET_NODES.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="2.2" fill="#22e5ff" />)}
            </g>

            {/* Chap: kontur chiziqlar va grafik */}
            <g transform="translate(20 210)" opacity=".7" fill="none" stroke="rgba(79,125,255,.7)" strokeWidth="1">
                <rect width="130" height="85" stroke="rgba(34,229,255,.35)" />
                {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M0,${14 + i * 12} q30,${-14 + i * 3} 60,0 t70,${i % 2 ? 6 : -6}`} />)}
            </g>
            <polyline className="hud-line" points={Array.from({ length: 24 }, (_, i) => `${20 + i * 5.5},${340 - Math.abs(Math.sin(i * 1.3)) * 22 - (i % 4) * 3}`).join(' ')} fill="none" stroke="#3b5bff" strokeWidth="2" />

            {/* Past: 4 ta kichik globus halqasi */}
            {[0, 1, 2, 3].map(i => (
                <g key={i} transform={`translate(${400 + i * 66} 640)`}>
                    <circle r="26" fill="none" stroke="rgba(79,125,255,.8)" strokeWidth="4" />
                    <g className={i % 2 ? 'hud-spin-rev' : 'hud-spin'}><path d={arcPath(0, 0, 26, 220, 340)} fill="none" stroke="#22e5ff" strokeWidth="4" strokeLinecap="round" /></g>
                    <circle r="15" fill="url(#hx)" stroke="#22e5ff" strokeWidth="1" />
                </g>
            ))}

            {/* Past-chap va past-o'ng: olti burchaklar */}
            {[[300, 625], [322, 612], [322, 638], [344, 625]].map(([x, y], i) => <polygon key={i} points={hexPts(x, y, 11)} fill="rgba(34,229,255,.12)" stroke="#22e5ff" strokeWidth="1" className="hud-flicker" style={{ animationDelay: `${i * .5}s` }} />)}
            {[[700, 612], [722, 625], [744, 612], [722, 600], [744, 638]].map(([x, y], i) => <polygon key={i} points={hexPts(x, y, 11)} fill="rgba(79,125,255,.15)" stroke="#4f7dff" strokeWidth="1" className="hud-flicker" style={{ animationDelay: `${i * .4}s` }} />)}

            {/* O'ng tepa: nuqtali dunyo xaritasi */}
            <g transform="translate(790 48) scale(.62)" opacity=".85" style={{ filter: 'drop-shadow(0 0 4px rgba(46,255,196,.5))' }}>
                <clipPath id="wm">{[...CONT, ...WORLD_EXTRA].map((d, i) => <path key={i} d={d} />)}</clipPath>
                <g transform="translate(120 100)" clipPath="url(#wm)"><rect x="-140" y="-120" width="320" height="240" fill="url(#dt)" /></g>
            </g>
            <g transform="translate(760 40)" fill="none" stroke="rgba(46,255,196,.6)" strokeWidth="1.5"><path d="M0,14 V0 H14" /><path d="M215,86 V100 H201" /></g>

            {/* Chap: nuqtalar ustuni va pastdagi xira globus */}
            {[0, 1, 2, 3, 4].map(i => <circle key={i} cx="177" cy={248 + i * 15} r={i > 2 ? 3.2 : 2.6} fill="#4f7dff" className="hud-flicker" style={{ animationDelay: `${i * .3}s` }} />)}
            <g transform="translate(78 438)">
                <circle r="42" fill="rgba(2,24,60,.7)" stroke="rgba(46,255,196,.35)" strokeWidth="1.2" />
                <circle r="42" fill="url(#hx)" opacity=".3" />
                <circle r="52" fill="none" stroke="rgba(79,125,255,.5)" strokeWidth="1" strokeDasharray="2 5" className="hud-spin" style={{ transformOrigin: '0 0', transformBox: 'view-box' }} />
            </g>

            {/* Konnektor chiziqlar (panellarni halqaga ulaydi) */}
            <g fill="none" stroke="rgba(79,125,255,.55)" strokeWidth="1.2">
                <polyline points="112,88 200,88 232,122" /><polyline points="888,88 800,88 770,122" />
                <polyline points="20,330 120,330 160,300" /><polyline points="20,588 150,588 190,560" />
                <polyline points="980,540 850,540 800,505" /><polyline points="820,400 780,400 750,372" />
            </g>

            {/* O'ng: kvadratlar ro'yxati, aylanalar qatori, DATA yozuvi */}
            {[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x="612" y={248 + i * 22} width="7" height="7" fill="none" stroke={i < 2 ? '#22e5ff' : 'rgba(46,255,196,.7)'} strokeWidth="1.2" />)}
            {[0, 1, 2, 3].map(i => <circle key={i} cx={862 + i * 22} cy="188" r="7" fill="none" stroke="rgba(79,125,255,.7)" strokeWidth="1.5" />)}
            <text x="916" y="558" fill="rgba(79,125,255,.8)" fontSize="11" fontFamily="JetBrains Mono, monospace" letterSpacing="2">DATA</text>
            <g transform="translate(790 540)" fill="rgba(34,229,255,.12)" stroke="#22e5ff" strokeWidth="1">
                {[0, 1, 2].map(i => <path key={i} d={`M${i * 36},0 h14 l8,8 v20 h-22 z`} className="hud-flicker" style={{ animationDelay: `${i * .6}s` }} />)}
            </g>

            {/* Past o'rtada: pufakchalar */}
            <g fill="#3b5bff"><circle cx="478" cy="684" r="7" /><circle cx="496" cy="676" r="5" fill="#22e5ff" /><circle cx="490" cy="694" r="4" /><circle cx="506" cy="690" r="3" fill="#4f7dff" /></g>

            {/* O'ng: spektr */}
            <g transform="translate(790 300)">
                {HUD_BARS.map((b, i) => <rect key={i} className="hud-bar" x={i * 6} y={-b.h} width="2.4" height={b.h * 2} fill="#3b5bff" style={{ animationDelay: `${-b.d}s`, transformOrigin: `${i * 6}px 0px` }} />)}
            </g>
            <g transform="translate(790 160)" fill="none" stroke="rgba(79,125,255,.6)">
                <rect width="100" height="6" /><rect y="14" width="60" height="6" /><rect x="70" y="14" width="30" height="6" stroke="#22e5ff" />
                <rect y="150" width="40" height="5" stroke="#ff4d6d" /><rect x="46" y="150" width="30" height="5" stroke="#22e5ff" />
            </g>
            <g transform="translate(790 470)" fill="none" stroke="rgba(79,125,255,.6)">
                {[0, 1, 2].map(i => <g key={i}><rect x={i * 36} width="22" height="30" /><rect x={i * 36} y="44" width="22" height="30" stroke="#22e5ff" /></g>)}
            </g>
        </svg>
    );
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

// Musiqa mavzusi orqa foni: skripka kaliti, naushnik, suzuvchi notalar va equalizer
function MusicBg() {
    const notes = [[8, 0, 16], [22, 3.5, 22], [37, 1.8, 14], [52, 5, 20], [66, 2.6, 17], [78, 6.2, 24], [90, 4.2, 15], [14, 7.5, 18]];
    return (
        <div className="mu-bg" aria-hidden="true">
            <i className="mu-pulse" />
            <i className="mu-orb o1" /><i className="mu-orb o2" /><i className="mu-orb o3" />
            <svg className="mu-clef" viewBox="0 0 100 250" fill="none">
                <defs>
                    <linearGradient id="muG" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#22d3ee" /><stop offset=".4" stopColor="#8b5cf6" /><stop offset=".7" stopColor="#ff4fd8" /><stop offset="1" stopColor="#ffb347" />
                    </linearGradient>
                </defs>
                <g stroke="url(#muG)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M50 62 C40 40 48 14 60 8 C72 14 76 40 62 66 C48 92 22 112 22 150 C22 182 76 190 80 154 C83 124 44 118 34 144 C28 164 50 172 56 156" />
                    <path d="M50 62 L52 200 C52 232 30 240 28 222" />
                </g>
                <circle cx="29" cy="222" r="6" fill="url(#muG)" />
            </svg>
            <svg className="mu-phones" viewBox="0 0 240 200" fill="none">
                <path d="M30 120 C30 20 210 20 210 120" stroke="url(#muG)" strokeWidth="10" strokeLinecap="round" />
                <rect x="12" y="100" width="46" height="84" rx="20" fill="url(#muG)" />
                <rect x="182" y="100" width="46" height="84" rx="20" fill="url(#muG)" />
                <rect x="22" y="116" width="16" height="52" rx="8" fill="#12041f" opacity=".5" />
                <rect x="202" y="116" width="16" height="52" rx="8" fill="#12041f" opacity=".5" />
            </svg>
            {notes.map(([x, d, sz], i) => (
                <svg key={i} className="mu-note" viewBox="0 0 24 32" style={{ left: `${x}%`, width: sz, animationDelay: `${-d}s`, animationDuration: `${14 + (i % 4) * 3}s`, color: ['#ff4fd8', '#22d3ee', '#ffb347', '#a78bfa'][i % 4] }}>
                    {i % 2 ? <path fill="currentColor" d="M9 3v17.2A5 5 0 1 0 12 25V9l10-2V3z" /> : <path fill="currentColor" d="M14 2v16.2A5 5 0 1 0 17 23V8c3 1 5 3 5 7 2-6-1-11-8-13z" />}
                </svg>
            ))}
            <div className="mu-eq">{Array.from({ length: 56 }, (_, i) => <b key={i} style={{ '--d': `${(i * 137 % 100) / 100 * -1.6}s`, '--s': `${0.7 + (i * 53 % 70) / 100}s`, '--h': `${30 + (i * 29 % 60)}%` }} />)}</div>
        </div>
    );
}

// Daftar mavzusi orqa foni: chetdagi yozuvlar (doodle), uchib o'tuvchi qog'oz samolyot, qalam
function DaftarBg() {
    const notes = [['a² + b² = c²', 6, 78, -6], ['5 ✓', 74, 86, 5], ['E = mc²', 88, 22, 4], ['Ajoyib!', 60, 92, -4], ['2 × 2 = 4', 18, 88, 3], ['★', 94, 60, 8], ['A+', 42, 94, -3]];
    return (
        <div className="df-bg" aria-hidden="true">
            {notes.map(([t, x, y, r], i) => <span key={i} className="df-doodle" style={{ left: `${x}%`, top: `${y}%`, '--r': `${r}deg`, animationDelay: `${-i * 1.3}s`, color: i % 2 ? '#d6403f' : '#2f54d6' }}>{t}</span>)}
            <svg className="df-plane" viewBox="0 0 64 40" fill="none" stroke="#2f54d6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
                <path d="M2 18 L62 2 L40 38 L30 24 Z" fill="#fffef8" /><path d="M30 24 L62 2" /><path d="M30 24 L28 34 L36 28" />
            </svg>
            <svg className="df-pencil" viewBox="0 0 120 24" fill="none">
                <path d="M2 12 L22 2 H104 V22 H22 Z" fill="#f4c542" stroke="#2f54d6" strokeWidth="2" strokeLinejoin="round" />
                <path d="M2 12 L22 2 V22 Z" fill="#f2dcb3" stroke="#2f54d6" strokeWidth="2" strokeLinejoin="round" />
                <path d="M2 12 L9 8.5 V15.5 Z" fill="#2f54d6" /><rect x="104" y="2" width="14" height="20" rx="3" fill="#ef7f8b" stroke="#2f54d6" strokeWidth="2" />
            </svg>
        </div>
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
    const [prefs, setPrefs] = useState(() => {
        try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem('admin_prefs') || '{}') }; } catch { return { ...DEFAULT_PREFS }; }
    });
    const setPref = (k, v) => setPrefs(p => {
        const n = { ...p, [k]: v };
        try { localStorage.setItem('admin_prefs', JSON.stringify(n)); } catch { /* ignore */ }
        return n;
    });
    const resetPrefs = () => {
        setPrefs({ ...DEFAULT_PREFS }); setRange(DEFAULT_PREFS.range);
        try { localStorage.removeItem('admin_prefs'); } catch { /* ignore */ }
    };
    const [range, setRange] = useState(() => {
        try { return JSON.parse(localStorage.getItem('admin_prefs') || '{}').range || DEFAULT_PREFS.range; } catch { return DEFAULT_PREFS.range; }
    });
    const [stuFilter, setStuFilter] = useState('all');
    const [pwConfirm, setPwConfirm] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [tFilter, setTFilter] = useState('all');
    const [cFilter, setCFilter] = useState('all');
    const [gFilter, setGFilter] = useState('all');
    const [acctOpen, setAcctOpen] = useState(false);
    const acctRef = useRef(null);
    const [coOpen, setCoOpen] = useState(false);
    const coRef = useRef(null);
    useEffect(() => {
        if (!coOpen) return undefined;
        const onDown = (e) => { if (coRef.current && !coRef.current.contains(e.target)) setCoOpen(false); };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('touchstart', onDown);
        return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('touchstart', onDown); };
    }, [coOpen]);
    const searchRef = useRef(null);
    // Tashqariga bosilsa yoki sahifa almashsa menyu yopiladi
    useEffect(() => {
        if (!acctOpen) return undefined;
        const onDown = (e) => { if (acctRef.current && !acctRef.current.contains(e.target)) setAcctOpen(false); };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('touchstart', onDown);
        return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('touchstart', onDown); };
    }, [acctOpen]);
    const [apiMs, setApiMs] = useState(null);
    const [lastSync, setLastSync] = useState(null);
    const [nowTick, setNowTick] = useState(() => Date.now());
    const [theme, setTheme] = useState(() => {
        try { const v = localStorage.getItem('admin_theme'); return ALL_THEMES.some(t => t.id === v) ? v : null; } catch { return null; }
    });
    const [preview, setPreview] = useState(null);
    const [sysDark, setSysDark] = useState(() => { try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch { return true; } });
    useEffect(() => {
        try {
            const mq = window.matchMedia('(prefers-color-scheme: dark)');
            const on = (e) => setSysDark(e.matches);
            mq.addEventListener('change', on);
            return () => mq.removeEventListener('change', on);
        } catch { return undefined; }
    }, []);
    useEffect(() => { if (theme) { try { localStorage.setItem('admin_theme', theme); } catch { /* ignore */ } } }, [theme]);
    // Kompaniya: serverdan olinadi, yo'q bo'lsa oxirgi nusxa
    const [company, setCompany] = useState(readCachedCompany);
    const [coStatus, setCoStatus] = useState('');
    useEffect(() => {
        let alive = true;
        fetchCompany(API).then(c => { if (alive) { setCompany(c); cacheCompany(c); } }).catch(() => {});
        return () => { alive = false; };
    }, []);
    const coTimer = useRef(null);
    const setCo = (patch) => {
        setCompany(c => { const n = { ...c, ...patch }; cacheCompany(n); return n; });
        setCoStatus('saving');
        clearTimeout(coTimer.current);
        coTimer.current = setTimeout(async () => {
            try {
                const saved = await saveCompany(API, localStorage.getItem('token'), patch);
                cacheCompany(saved);
                setCoStatus('saved');
            } catch { setCoStatus('local'); }
        }, 700);
    };
    // Qaysi mavzular ruxsat etilgan
    const allowedThemes = ALL_THEMES.filter(t => t.group === 'work' || company.allow_special);
    const pickTheme = (id) => (allowedThemes.some(t => t.id === id) ? id : 'auto');
    const themeId = pickTheme(theme || company.default_theme || 'auto');
    const themeRef = useRef(themeId);
    themeRef.current = themeId;
    const allowedRef = useRef(allowedThemes);
    allowedRef.current = allowedThemes;
    const resolved = themeId === 'auto' ? (sysDark ? 'dark' : 'light') : themeId;
    const active = preview || resolved;
    // Mavzuni almashtirish: brauzer qo'llasa — bosilgan joydan doira bo'lib yoyiladi
    const applyTheme = (id, ev) => {
        setPreview(null);
        if (id === themeId) return;
        const run = () => flushSync(() => setTheme(id));
        let reduce = false;
        try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* ignore */ }
        if (!document.startViewTransition || reduce || !prefs.motion) { run(); return; }
        const x = ev?.clientX ?? window.innerWidth / 2, y = ev?.clientY ?? window.innerHeight / 2;
        const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        const vt = document.startViewTransition(run);
        vt.ready.then(() => document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        )).catch(() => {});
    };
    const cycleTheme = (ev) => applyTheme(allowedThemes[(allowedThemes.findIndex(t => t.id === themeId) + 1) % allowedThemes.length].id, ev);
    // "/" bosilsa qidiruvga o'tadi
    useEffect(() => {
        const onSlash = (e) => {
            const tag = (e.target.tagName || '').toLowerCase();
            if (['input', 'textarea', 'select'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
            if (e.key === 't' || e.key === 'T') setTheme(allowedRef.current[(allowedRef.current.findIndex(t => t.id === themeRef.current) + 1) % allowedRef.current.length].id);
        };
        window.addEventListener('keydown', onSlash);
        return () => window.removeEventListener('keydown', onSlash);
    }, []);
    useEffect(() => { const id = setInterval(() => setNowTick(Date.now()), 60000); return () => clearInterval(id); }, []);

    const [newUser, setNewUser] = useState({ name: '', username: '', password: '', role: 'student' });
    const [newCourse, setNewCourse] = useState({ name: '', price: '', description: '' });
    const [newGroup, setNewGroup] = useState({ name: '', course_id: '', teacher_id: '', days: '', start_time: '' });
    const [pw, setPw] = useState({ old_password: '', new_password: '' });

    // Kiber mavzu: katta, tez harakatlanuvchi neon sharlar (konteyner o'lchamiga qarab)
    const orbsBox = useRef(null);
    const orbRefs = useRef([]);
    useEffect(() => {
        if (active !== 'cyber') return undefined;
        let frameId;
        const start = performance.now();
        const animate = (now) => {
            const t = (now - start) / 1000;
            const box = orbsBox.current;
            if (box) {
                const W = box.clientWidth, H = box.clientHeight;
                ORBS.forEach((o, i) => {
                    const el = orbRefs.current[i];
                    if (!el) return;
                    const x = W * (o.x + Math.sin(t * o.sx + o.ph) * o.ax);
                    const y = H * (o.y + Math.cos(t * o.sy + o.ph) * o.ay);
                    const sc = 1 + Math.sin(t * o.sx * 1.7 + o.ph) * 0.18;
                    el.style.transform = `translate3d(${x - o.size / 2}px, ${y - o.size / 2}px, 0) scale(${sc})`;
                });
            }
            frameId = requestAnimationFrame(animate);
        };
        frameId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frameId);
    }, [active, prefs.motion]);

    const brandHex = /^#[0-9a-fA-F]{6}$/.test(company.brand_color || '') ? company.brand_color : null;
    const accentPick = prefs.accent === 'theme'
        ? (brandHex ? { hex: brandHex, ink: inkFor(brandHex) } : null)   // standart: kompaniya brend rangi
        : ACCENTS.find(a => a.id === prefs.accent);
    const accentOn = active !== 'cyber' && active !== 'custom' && accentPick && accentPick.hex;
    const accentHex = accentOn ? accentPick.hex : active === 'custom' ? prefs.customAccent : (THEMES.find(t => t.id === active)?.hex || '#7c93ff');
    PALETTE.splice(0, PALETTE.length, ...(active === 'cyber' ? CYBER_PAL : [accentHex, ...SOFT_PAL.slice(1)]));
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
        if (!prefs.autoRefresh) return undefined;
        const id = setInterval(fetchData, prefs.autoRefresh * 60000);
        return () => clearInterval(id);
    }, [prefs.autoRefresh, fetchData]);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') { setModal(null); setReturnTo(null); setSearchOpen(false); setAcctOpen(false); setCoOpen(false); } };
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
    const logout = () => { ['token', 'role', 'user'].forEach(k => { try { localStorage.removeItem(k); } catch { /* ignore */ } }); window.location.replace('/'); };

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
                const status = nowMin >= st + prefs.lessonMin ? 'done' : nowMin >= st ? 'live' : st - nowMin <= 60 ? 'soon' : 'later';
                return { id: g.id, time: String(g.start_time).slice(0, 5), st, name: g.name, sub: [g.course?.name, g.teacher?.name].filter(Boolean).join(' · '), status };
            })
            .sort((a, b) => a.st - b.st);
    }, [groups, nowTick, prefs.lessonMin]);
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

    const go = (id, text = '') => { setAcctOpen(false); setCoOpen(false); setPage(id); setQuery(text); setSidebarOpen(false); setSearchOpen(false); };
    const closeModal = () => { setModal(null); setReturnTo(null); };
    const counts = { students: students.length, teachers: teachers.length, courses: courses.length, groups: groups.length };

    const hitGroups = !q ? [] : [
        { id: 'students', label: "O'quvchilar", icon: GraduationCap, color: PALETTE[0], items: fStudents.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: x.username })) },
        { id: 'teachers', label: "O'qituvchilar", icon: Users, color: PALETTE[1], items: fTeachers.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: x.username })) },
        { id: 'courses', label: 'Kurslar', icon: BookOpen, color: PALETTE[3], items: fCourses.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: `${money(x.price)} so'm` })) },
        { id: 'groups', label: 'Guruhlar', icon: Layers, color: PALETTE[2], items: fGroups.slice(0, 3).map(x => ({ key: x.id, title: x.name, sub: x.course?.name || '' })) },
    ].filter(g => g.items.length);
    const globalSearch = page === 'dashboard' || page === 'settings' || page === 'profile';
    const onSearchKey = (e) => {
        if (e.key === 'Enter' && globalSearch && hitGroups.length) go(hitGroups[0].id, query.trim());
        if (e.key === 'Escape') { setQuery(''); setSearchOpen(false); e.currentTarget.blur(); }
    };

    const STAT_CODE = { students: 'STU-01', teachers: 'TCH-01', groups: 'GRP-01', courses: 'CRS-01' };
    const StatCard = ({ icon: Icon, tint, label, value, series, color, to }) => (
        <div className="card stat clickable" role="button" tabIndex={0} onClick={() => go(to)} onKeyDown={e => e.key === 'Enter' && go(to)}>
            <div className="stat-top">
                <div className="stat-icon" style={{ background: tint, color }}><Icon size={22} /></div>
                <div>
                    <div className="stat-value">{value}</div>
                    <div className="stat-label">{label}</div>
                </div>
                <span className="stat-code">{STAT_CODE[to]}</span>
            </div>
            <Sparkline values={series} color={color} />
        </div>
    );

    const Empty = ({ text }) => <div className="empty">{text}</div>;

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
                    <div className="card-head"><h3>Tezkor amallar</h3><span className="tag">CMD</span></div>
                    <div className="quick">
                        <button onClick={() => { setNewUser({ ...newUser, role: 'student' }); setModal('student'); }}><span style={{ background: 'rgba(56,189,248,0.14)', color: PALETTE[0] }}><GraduationCap size={22} /></span>O'quvchi qo'shish</button>
                        <button onClick={() => { setNewUser({ ...newUser, role: 'teacher' }); setModal('teacher'); }}><span style={{ background: 'rgba(129,140,248,0.14)', color: PALETTE[1] }}><Users size={22} /></span>O'qituvchi qo'shish</button>
                        <button onClick={() => setModal('course')}><span style={{ background: 'rgba(251,191,36,0.14)', color: PALETTE[3] }}><BookOpen size={22} /></span>Kurs qo'shish</button>
                        <button onClick={() => setModal('group')}><span style={{ background: 'rgba(52,211,153,0.14)', color: PALETTE[2] }}><Layers size={22} /></span>Guruh ochish</button>
                    </div>
                </div>

            </div>

            {(prefs.showSchedule || prefs.showMonitor) && <div className={`grid-2 ${prefs.showSchedule && prefs.showMonitor ? '' : 'one'}`}>
                {prefs.showSchedule && <div className="card">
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
                </div>}

                {prefs.showMonitor && <div className="card">
                    <div className="card-head"><h3>Tizim holati</h3><button className="link" onClick={() => go('settings')}>Sozlamalar →</button></div>
                    <div className="mon">
                        <div><Server size={18} /><span>Server</span><b className={loadError ? 'bad' : 'good'}>{loadError ? 'Ulanmagan' : 'Ulangan'}</b></div>
                        <div><Activity size={18} /><span>API javob vaqti</span><b>{apiMs !== null ? `${apiMs} ms` : '—'}</b></div>
                        <div><Database size={18} /><span>Jami yozuvlar</span><b>{students.length + teachers.length + courses.length + groups.length}</b></div>
                        <div><RefreshCw size={18} /><span>Oxirgi yangilanish</span><b>{lastSync ? lastSync.toTimeString().slice(0, 5) : '—'}</b></div>
                    </div>
                </div>}
            </div>}

            {prefs.showActivity && <div className="grid-1">
                <div className="card">
                    <div className="card-head"><h3>So'nggi faollik</h3><span className="tag">LOG</span></div>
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
            </div>}

            {prefs.showCharts && groups.length > 0 && <div className="grid-3">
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
        const download = (name, rows) => {
            const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const blob = new Blob(['﻿' + rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
            const el = document.createElement('a');
            el.href = URL.createObjectURL(blob); el.download = name; el.click();
            setTimeout(() => URL.revokeObjectURL(el.href), 1000);
        };
        const miniStats = (items) => (
            <div className="mini-stats">{items.map(([Ic, cls, val, label], i) => (
                <div className="card" key={i}><span className={`ms-ico ${cls}`}><Ic size={20} /></span><div><b>{val}</b><span>{label}</span></div><span className="tag">{`${page.slice(0, 3).toUpperCase()}-0${i + 1}`}</span></div>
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
        if (page === 'settings') {
            const Toggle = ({ k, title, hint }) => (
                <label className="opt"><div><b>{title}</b>{hint && <span>{hint}</span>}</div>
                    <input type="checkbox" className="sw" checked={!!prefs[k]} onChange={e => setPref(k, e.target.checked)} /></label>
            );
            const total = students.length + teachers.length + courses.length + groups.length;
            return (<>
                <PageHead title="Sozlamalar" sub="Dashboard va platforma sozlamalari" action={<button className="btn ghost" onClick={resetPrefs}><RefreshCw size={15} /> Asl holatga qaytarish</button>} />
                <div className="set-grid">
                    <div className="set-col">
                        <div className="card">
                            <div className="card-head"><div><h3><Layers size={17} /> Platforma</h3><small className="mono-sub">O'quv markazi ma'lumotlari</small></div><span className="tag">SYS-01</span></div>
                            <div className="form">
                                <label>Markaz nomi
                                    <input value={company.name} maxLength={60} onChange={e => setCo({ name: e.target.value || 'SmartEdu' })} />
                                </label>
                                <label>Dars davomiyligi (daqiqa)
                                    <select value={prefs.lessonMin} onChange={e => setPref('lessonMin', Number(e.target.value))}>
                                        {[45, 60, 90, 120].map(m => <option key={m} value={m}>{m} daqiqa</option>)}
                                    </select>
                                </label>
                                <button type="button" className="btn ghost wide" onClick={() => setCoOpen(true)}><Building2 size={15} /> Kompaniya ma'lumotlari</button>
                                <p className="hint">Dars davomiyligi "Bugungi jadval"da dars qachon TUGAGAN deb belgilanishini aniqlaydi.</p>
                            </div>
                        </div>
                        <div className="card">
                            <div className="card-head"><div><h3><Activity size={17} /> Ma'lumotlar</h3><small className="mono-sub">Yangilanish va ulanish</small></div><span className="tag">SYS-02</span></div>
                            <div className="form">
                                <label>Avtomatik yangilash
                                    <select value={prefs.autoRefresh} onChange={e => setPref('autoRefresh', Number(e.target.value))}>
                                        <option value={0}>O'chirilgan</option><option value={1}>Har 1 daqiqada</option><option value={5}>Har 5 daqiqada</option><option value={15}>Har 15 daqiqada</option>
                                    </select>
                                </label>
                            </div>
                            <dl className="kv">
                                <div><dt>Server</dt><dd className={loadError ? 'bad' : 'good'}>{loadError ? 'Ulanmagan' : `Ulangan${apiMs !== null ? ` · ${apiMs} ms` : ''}`}</dd></div>
                                <div><dt>Jami yozuvlar</dt><dd>{total}</dd></div>
                                <div><dt>Oxirgi yangilanish</dt><dd>{lastSync ? lastSync.toTimeString().slice(0, 8) : '—'}</dd></div>
                            </dl>
                            <button className="btn ghost wide" onClick={() => { setLoading(true); fetchData(); }}><RefreshCw size={15} /> Hozir yangilash</button>
                        </div>
                    </div>
                    <div className="set-col">
                        <div className="card">
                            <div className="card-head"><div><h3><SlidersHorizontal size={17} /> Dashboard bo'limlari</h3><small className="mono-sub">Nimalar ko'rinishini tanlang</small></div><span className="tag">SYS-03</span></div>
                            <div className="opts">
                                <Toggle k="showSchedule" title="Bugungi jadval" hint="Bugungi darslar ro'yxati" />
                                <Toggle k="showMonitor" title="Tizim holati" hint="Server, API tezligi, yozuvlar" />
                                <Toggle k="showActivity" title="So'nggi faollik" hint="Yangi qo'shilganlar lentasi" />
                                <Toggle k="showCharts" title="Guruhlar diagrammasi va band o'qituvchilar" />
                            </div>
                            <label className="opt-sel">Grafik davri (boshlang'ich)
                                <select value={prefs.range} onChange={e => { const v = Number(e.target.value); setPref('range', v); setRange(v); }}>
                                    <option value={3}>3 oy</option><option value={6}>6 oy</option><option value={12}>1 yil</option>
                                </select>
                            </label>
                        </div>
                        <div className="card">
                            <div className="card-head"><div><h3><Zap size={17} /> Effektlar</h3><small className="mono-sub">Animatsiyalar va fon</small></div><span className="tag">SYS-04</span></div>
                            <div className="opts">
                                <Toggle k="motion" title="Animatsiyalar" hint="Sahifa o'tishi, harakatlanuvchi sharlar" />
                                <Toggle k="hud" title="Kiber HUD fon" hint="Faqat Kiber mavzuda ko'rinadi" />
                            </div>
                        </div>
                    </div>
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
            <PageHead title="Profil sozlamalari" sub="Hisob xavfsizligi va parol" />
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
        const FIELDS = [['phone', 'Telefon', Phone, '+998 90 123 45 67'], ['email', 'Elektron pochta', Mail, 'info@markaz.uz'], ['address', 'Manzil', MapPin, 'Toshkent, ...'], ['website', 'Veb-sayt', Globe, 'https://...'], ['hours', 'Ish vaqti', Clock3, 'Du–Sha, 09:00–20:00'], ['telegram', 'Telegram', Send, '@markaz']];
        const card = [company.name, company.tagline, ...FIELDS.filter(([k]) => company[k]).map(([k, l]) => `${l}: ${company[k]}`)].join('\n');
        const BRANDS = ['#4f46e5', '#2563eb', '#0891b2', '#059669', '#d97706', '#dc2626', '#db2777', '#7c3aed'];
        const pickLogo = async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            try { setCo({ logo: await shrinkLogo(f) }); } catch { notify("Rasmni o'qib bo'lmadi", 'err'); }
        };
        const STATUS = { saving: 'Saqlanmoqda…', saved: 'Serverga saqlandi — hamma panelda ko\'rinadi', local: 'Serverga saqlanmadi (faqat shu brauzerda). Backend yangilanganmi?' };
        return (
            <div className="co-body">
                <div className="co-hero">
                    <label className="co-logo big up" title="Logotip yuklash">
                        {company.logo ? <img src={company.logo} alt="" /> : (company.name || 'S').slice(0, 1).toUpperCase()}
                        <input type="file" accept="image/*" hidden onChange={pickLogo} />
                    </label>
                    <div className="co-names">
                        <input value={company.name} maxLength={60} onChange={e => setCo({ name: e.target.value || 'SmartEdu' })} placeholder="Kompaniya nomi" />
                        <input value={company.tagline || ''} maxLength={80} onChange={e => setCo({ tagline: e.target.value })} placeholder="Shior yoki yo'nalish" />
                    </div>
                </div>
                {company.logo && <button className="linkish" style={{ justifySelf: 'start' }} onClick={() => setCo({ logo: null })}>Logotipni olib tashlash</button>}

                <div className="co-sec">
                    <b>Brend rangi</b>
                    <div className="brand-row">
                        {BRANDS.map(c => <button key={c} className={`swatch${company.brand_color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setCo({ brand_color: c })} title={c}>{company.brand_color === c && <Check size={15} />}</button>)}
                        <label className="swatch custom" title="O'zingiz tanlang"><input type="color" value={brandHex || '#4f46e5'} onChange={e => setCo({ brand_color: e.target.value })} /></label>
                        {company.brand_color && <button className="linkish" onClick={() => setCo({ brand_color: null })}>Tozalash</button>}
                    </div>
                </div>

                <div className="co-sec">
                    <b>Platforma mavzusi</b>
                    <div className="co-two">
                        <label>Yangi foydalanuvchilar uchun
                            <select value={pickTheme(company.default_theme)} onChange={e => setCo({ default_theme: e.target.value })}>
                                {allowedThemes.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                            </select>
                        </label>
                        <label className="chk"><input type="checkbox" className="sw" checked={!!company.allow_special} onChange={e => setCo({ allow_special: e.target.checked })} /><span>Pro mavzularga ruxsat</span></label>
                    </div>
                </div>

                <div className="co-stats">
                    {[[GraduationCap, students.length, "O'quvchilar"], [Users, teachers.length, "O'qituvchilar"], [BookOpen, courses.length, 'Kurslar'], [Layers, groups.length, 'Guruhlar']].map(([Ic, n, l]) => (
                        <div key={l}><Ic size={16} /><b>{n}</b><span>{l}</span></div>
                    ))}
                </div>
                <div className="co-fields">
                    {FIELDS.map(([k, l, Ic, ph]) => (
                        <label key={k}><span><Ic size={13} /> {l}</span>
                            <input value={company[k] || ''} onChange={e => setCo({ [k]: e.target.value })} placeholder={ph} /></label>
                    ))}
                    <label><span><Send size={13} /> Instagram</span><input value={company.instagram || ''} onChange={e => setCo({ instagram: e.target.value })} placeholder="@markaz" /></label>
                </div>
                <p className={`hint${coStatus === 'local' ? ' bad' : ''}`}>{STATUS[coStatus] || "O'zgarishlar avtomatik saqlanadi."}</p>
                <div className="co-actions">
                    <button className="btn ghost" onClick={() => { try { navigator.clipboard.writeText(card); notify('Kontakt nusxalandi'); } catch { notify('Nusxalab bo\'lmadi', 'err'); } }}><Copy size={15} /> Kontaktni nusxalash</button>
                    <button className="btn primary" onClick={() => setCoOpen(false)}>Tayyor</button>
                </div>
            </div>
        );
    };

    const renderThemes = () => (
            <div className="th-body">
                {[['work', 'Oddiy mavzular', "Faqat ranglar o'zgaradi — harakat va shrift o'zgarmaydi"], ['fun', 'Pro mavzular', "Rang, harakat va shrift — butunlay boshqacha uslub"]].map(([g, title, sub]) => {
                    const list = allowedThemes.filter(t => t.group === g);
                    if (!list.length) return null;
                    return (
                        <div key={g} className="tgroup">
                            <div className="tgroup-head"><b>{title}</b><span>{sub}</span>{g === 'fun' && <em className="fun-badge">Pro</em>}</div>
                            <div className="tgal">
                                {list.map(t => (
                        <button key={t.id} className={`tcard${themeId === t.id ? ' on' : ''}`} onClick={(e) => applyTheme(t.id, e)}
                            onMouseEnter={() => { try { if (window.matchMedia('(hover: hover)').matches && t.id !== 'auto') setPreview(t.id); } catch { /* ignore */ } }}
                            onMouseLeave={() => setPreview(null)}>
                            <div className={`tp th-${t.id}`} style={t.id === 'custom' ? customVars(prefs.customBg, prefs.customAccent) : undefined}>
                                {t.id === 'auto' ? <span className="au-dot"><Monitor size={22} /></span> : <>
                                    <div className="s"><u /><u /><u /><u /></div>
                                    <div className="m">
                                        <div className="r"><i /><i /><i /></div>
                                        <div className="c"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0,30 C15,28 20,12 35,16 S60,30 72,14 S92,8 100,6" fill="none" stroke="var(--t-accent)" strokeWidth="2.4" /><path d="M0,30 C15,28 20,12 35,16 S60,30 72,14 S92,8 100,6 V40 H0Z" fill="var(--t-accent)" opacity=".14" /></svg></div>
                                    </div>
                                </>}
                            </div>
                            <div className="tmeta"><b><t.icon size={14} />{t.label}</b><span>{t.tag}</span>{themeId === t.id && <i className="tick"><Check size={13} /></i>}</div>
                        </button>
                    ))}
                            </div>
                            {g === 'work' && themeId === 'custom' && (
                                <div className="rgb-row">
                                    <label>Fon rangi<input type="color" value={prefs.customBg} onChange={e => setPref('customBg', e.target.value)} /><code>{prefs.customBg}</code></label>
                                    <label>Aksent rangi<input type="color" value={prefs.customAccent} onChange={e => setPref('customAccent', e.target.value)} /><code>{prefs.customAccent}</code></label>
                                    <span>Matn va kartalar rangi fonga qarab o'zi moslashadi.</span>
                                </div>
                            )}
                        </div>
                    );
                })}
                <p className="app-note">Kursorni kartaga olib borsangiz, mavzu vaqtincha ko'rinadi. Bossangiz saqlanadi. Klaviaturada <kbd>T</kbd> mavzuni almashtiradi.</p>
                <div className="app-sec">
                    <b>Aksent rangi {brandHex && prefs.accent === 'theme' ? '(kompaniya rangi)' : ''}</b>
                    <div className="accent-row">
                        {ACCENTS.map(a => (
                            <button key={a.id} className={`swatch${a.id === 'theme' ? ' theme' : ''}${prefs.accent === a.id ? ' on' : ''}`} title={a.label} disabled={active === 'cyber'}
                                style={a.hex ? { background: a.hex } : undefined} onClick={() => setPref('accent', a.id)}>{prefs.accent === a.id && a.hex && <Check size={15} />}</button>
                        ))}
                        {active === 'cyber' && <span className="app-note" style={{ margin: 0 }}>Kiber mavzu o'z rangida qoladi.</span>}
                    </div>
                </div>
                <div className="app-sec">
                    <b>Zichlik</b>
                    <div className="seg" style={{ width: 'fit-content' }}>
                        <button className={prefs.density !== 'compact' ? 'on' : ''} onClick={() => setPref('density', 'comfortable')}>Keng</button>
                        <button className={prefs.density === 'compact' ? 'on' : ''} onClick={() => setPref('density', 'compact')}>Ixcham</button>
                    </div>
                </div>
                        </div>
    );

    const isUserModal = modal === 'student' || modal === 'teacher';

    return (
        <div className={`shell neo th-${active}${active === 'cyber' ? ' cyber' : ''}${prefs.motion ? '' : ' calm'}${prefs.density === 'compact' ? ' compact' : ''}`} style={{ position: 'relative', overflow: 'hidden', ...(active === 'custom' ? customVars(prefs.customBg, prefs.customAccent) : {}), ...(accentOn ? { '--t-accent': accentPick.hex, '--t-ink': accentPick.ink } : {}) }}>
            <style>{THEME_CSS}</style>
            <style>{CSS}</style>
            <style>{THEMES_CSS}</style>
            <style>{`
                .shell.neo .main { background: transparent !important; position: relative; z-index: 2; }
                .shell.neo:not(.cyber) .tag, .shell.neo:not(.cyber) .stat-code { display: none !important; }
            `}</style>

            {/* JS bilan harakatlanuvchi Moving Blur sharlari (faqat Kiber mavzuda) */}
            {active === 'music' && <MusicBg />}
            {active === 'daftar' && <DaftarBg />}
            {active === 'cyber' && prefs.motion && <div ref={orbsBox} className="cy-bg" aria-hidden="true">
                {ORBS.map((o, i) => (
                    <div key={i} ref={el => { orbRefs.current[i] = el; }} className="cy-orb"
                        style={{ width: o.size, height: o.size, background: `radial-gradient(circle, rgba(${o.c},${o.a}) 0%, rgba(${o.c},0) 68%)` }} />
                ))}
                {prefs.hud && <CyberHud />}
            </div>}

            {sidebarOpen && <div className="backdrop" onClick={() => setSidebarOpen(false)} />}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="brand"><div className="brand-logo">{company.logo ? <img src={company.logo} alt="" /> : <Shield size={22} />}</div><div><b>{company.name}</b><span>{company.tagline}</span></div></div>
                <nav>
                    {MENU.map(m => (
                        <button key={m.id} className={page === m.id ? 'active' : ''} onClick={() => go(m.id)}>
                            <m.icon size={19} />{m.label}
                            {counts[m.id] !== undefined && <em className="nav-count">{counts[m.id]}</em>}
                        </button>
                    ))}
                </nav>
                <div className="acct-wrap" ref={acctRef}>
                    <button className="acct" onClick={() => setAcctOpen(o => !o)} aria-expanded={acctOpen}>
                        <span className="avatar lg">{initials(adminName)}</span>
                        <div><b>{adminName}</b><span>Administrator</span></div>
                        <ChevronDown size={16} className={acctOpen ? 'flip' : ''} />
                    </button>
                    {acctOpen && <div className="acct-menu">
                        <div className="am-head"><span className="avatar lg">{initials(adminName)}</span>
                            <div><b>{adminName}</b><span>{loadError ? 'Server ulanmagan' : lastSync ? `Yangilangan: ${lastSync.toTimeString().slice(0, 5)}` : 'Administrator'}</span></div></div>
                        <div className="am-label">Mavzu</div>
                        <div className="am-dots">{ALL_THEMES.map(t => <button key={t.id} title={t.label} className={themeId === t.id ? 'on' : ''} style={{ background: `linear-gradient(135deg, ${t.dot[0]} 50%, ${t.dot[1]} 50%)` }} onClick={(e) => applyTheme(t.id, e)} />)}</div>
                        <button className="am-more" onClick={() => { setAcctOpen(false); setModal('themes'); }}><Palette size={14} /> Barcha mavzular va ranglar…</button>
                        <div className="am-sep" />
                        <button onClick={() => go('profile')}><User size={15} /> Profil sozlamalari</button>
                        <button onClick={() => { setAcctOpen(false); setCoOpen(true); }}><Building2 size={15} /> Kompaniya ma'lumotlari</button>
                        <button onClick={() => go('profile')}><Lock size={15} /> Parolni o'zgartirish</button>
                        <button onClick={() => { setAcctOpen(false); setLoading(true); fetchData(); }}><RefreshCw size={15} /> Ma'lumotlarni yangilash</button>
                        <button onClick={() => { setAcctOpen(false); try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch { /* ignore */ } }}><Maximize size={15} /> To'liq ekran</button>
                        <button onClick={() => { setAcctOpen(false); setModal('help'); }}><Keyboard size={15} /> Tezkor tugmalar</button>
                        <button onClick={() => { setAcctOpen(false); try { navigator.clipboard.writeText(window.location.origin + '/login'); notify('Kirish havolasi nusxalandi'); } catch { notify('Nusxalab bo\'lmadi', 'err'); } }}><Copy size={15} /> Havolani nusxalash</button>
                        <div className="am-sep" />
                        <button className="out" onClick={logout}><LogOut size={15} /> Chiqish</button>
                    </div>}
                </div>
            </aside>

            <div className="main">
                <header className="topbar">
                    <button className="menu-btn" onClick={() => setSidebarOpen(true)}><Menu size={22} /></button>
                    <div className="search"><Search size={17} />
                        <input
                            ref={searchRef}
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
                    <button className="theme-btn" onClick={cycleTheme} title="Mavzuni almashtirish">
                        {(() => { const T = ALL_THEMES.find(t => t.id === themeId) || THEMES[0]; return <><T.icon size={15} />{T.short}</>; })()}
                    </button>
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
                            <h3>{isUserModal ? (modal === 'student' ? "Yangi o'quvchi" : "Yangi o'qituvchi") : modal === 'course' ? 'Yangi kurs' : modal === 'help' ? 'Tezkor tugmalar' : modal === 'themes' ? 'Mavzular' : 'Yangi guruh'}</h3>
                            <button className="icon-btn" onClick={closeModal}><X size={18} /></button>
                        </div>

                        {modal === 'themes' && renderThemes()}

                        {modal === 'help' && (
                            <dl className="kv keys">
                                <div><dt>Qidiruvga o'tish</dt><dd><kbd>/</kbd></dd></div>
                                <div><dt>Qidiruvdan natijaga o'tish</dt><dd><kbd>Enter</kbd></dd></div>
                                <div><dt>Oyna / qidiruv / menyuni yopish</dt><dd><kbd>Esc</kbd></dd></div>
                                <div><dt>Mavzuni almashtirish</dt><dd><kbd>T</kbd></dd></div>
                            </dl>
                        )}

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
