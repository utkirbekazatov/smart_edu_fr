// Admin / O'qituvchi / O'quvchi panellari uchun UMUMIY mavzu tizimi:
// mavzular ro'yxati, orqa fonlar (Cyber HUD, Musiqa, Daftar), hook va galereya.
import { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun, Contrast, BookOpen, Palette, Music, Zap, Building2, Monitor, Check } from 'lucide-react';
import { readCachedCompany, cacheCompany, fetchCompany, inkFor } from './company';

export const THEMES = [
    { id: 'dark', label: 'Graphite', short: 'Tungi', tag: 'Sokin va chuqur qora', icon: Moon, group: 'work', hex: '#7c93ff', dot: ['#10131a', '#7c93ff'] },
    { id: 'light', label: 'Porcelain', short: 'Kunduzgi', tag: 'Iliq va toza yorug\'lik', icon: Sun, group: 'work', hex: '#4f46e5', dot: ['#ffffff', '#4f46e5'] },
    { id: 'midnight', label: 'Midnight', short: 'Midnight', tag: 'Chinakam qora, amber aksent', icon: Contrast, group: 'work', hex: '#f5a524', dot: ['#000000', '#f5a524'] },
    { id: 'music', label: 'Musiqa', short: 'Musiqa', tag: 'Equalizer, bas urishi va neon', icon: Music, group: 'fun', hex: '#ff4fd8', dot: ['#12041f', '#ff4fd8'] },
    { id: 'daftar', label: 'Daftar', short: 'Daftar', tag: 'Katakli daftar, qo\'lyozma, qalam izlari', icon: BookOpen, group: 'fun', hex: '#2f54d6', dot: ['#fffef8', '#2f54d6'] },
    { id: 'doska', label: 'Doska', short: 'Doska', tag: 'Maktab doskasi ranglari', icon: BookOpen, group: 'work', hex: '#f2e8a0', dot: ['#1f3a30', '#f2e8a0'] },
    { id: 'custom', label: "O'zim tanlayman", short: 'RGB', tag: 'Fon va aksentni o\'zingiz belgilang', icon: Palette, group: 'work', hex: '#ff8a3d', dot: ['#1c2a3a', '#ff8a3d'] },
    { id: 'cyber', label: 'Cyber', short: 'Kiber', tag: 'Neon HUD va harakatli fon', icon: Zap, group: 'fun', hex: '#22e5ff', dot: ['#030a26', '#22e5ff'] },
];
export const AUTO_THEME = { id: 'auto', label: 'Kompaniya', short: 'Kompaniya', tag: 'Brend rangi · qurilmaga moslashadi', icon: Building2, group: 'work', hex: '#7c93ff', dot: ['#0b0d11', '#f3f1ec'] };
export const ALL_THEMES = [AUTO_THEME, ...THEMES];
const hx = (h) => { const n = parseInt((h || '#000000').slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (a) => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = hx(a), y = hx(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lum = (h) => { const [r, g, b] = hx(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
// Foydalanuvchi tanlagan fon + aksentdan to'liq token to'plamini yasaydi
export const customVars = (bg, ac) => {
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
export const ACCENTS = [
    { id: 'theme', label: 'Kompaniya rangi' },
    { id: 'blue', label: "Ko'k", hex: '#3b82f6', ink: '#ffffff' },
    { id: 'violet', label: 'Binafsha', hex: '#8b5cf6', ink: '#ffffff' },
    { id: 'emerald', label: 'Zumrad', hex: '#10b981', ink: '#04130d' },
    { id: 'teal', label: 'Tirkuz', hex: '#14b8a6', ink: '#03201c' },
    { id: 'rose', label: 'Atirgul', hex: '#f43f5e', ink: '#ffffff' },
    { id: 'amber', label: 'Amber', hex: '#f59e0b', ink: '#1b1100' },
];
export const ORBS = [
    { x: 0.15, y: 0.2, ax: 0.35, ay: 0.3, sx: 0.55, sy: 0.42, ph: 0, size: 560, c: '34,211,238', a: 0.55 },
    { x: 0.85, y: 0.8, ax: 0.38, ay: 0.3, sx: 0.48, sy: 0.6, ph: 2, size: 620, c: '59,91,255', a: 0.6 },
    { x: 0.5, y: 0.5, ax: 0.4, ay: 0.38, sx: 0.7, sy: 0.52, ph: 4, size: 480, c: '255,59,107', a: 0.38 },
    { x: 0.8, y: 0.15, ax: 0.3, ay: 0.25, sx: 0.62, sy: 0.74, ph: 1, size: 420, c: '45,255,196', a: 0.4 },
    { x: 0.2, y: 0.85, ax: 0.3, ay: 0.25, sx: 0.5, sy: 0.66, ph: 3, size: 440, c: '125,92,255', a: 0.45 },
];
export const CYBER_PAL = ['#22e5ff', '#4f7dff', '#2effc4', '#ff4d6d', '#ff8a5c', '#a78bfa'];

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

export function CyberHud() {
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

// Musiqa mavzusi orqa foni: skripka kaliti, naushnik, suzuvchi notalar va equalizer
export function MusicBg() {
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
export function DaftarBg() {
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


export const THEME_PREF_DEFAULTS = { motion: true, hud: true, accent: 'theme', density: 'comfortable', customBg: '#1c2a3a', customAccent: '#ff8a3d' };

// Mavzu holati: tanlov, ko'rib chiqish, kompaniya brendi, aksent, harakat sozlamalari
export function useThemeKit(API) {
    const [prefs, setPrefs] = useState(() => {
        try { return { ...THEME_PREF_DEFAULTS, ...JSON.parse(localStorage.getItem('admin_prefs') || '{}') }; } catch { return { ...THEME_PREF_DEFAULTS }; }
    });
    const setPref = (k, v) => setPrefs(p => {
        const n = { ...p, [k]: v };
        try { localStorage.setItem('admin_prefs', JSON.stringify(n)); } catch { /* ignore */ }
        return n;
    });
    const [theme, setTheme] = useState(() => {
        try { const v = localStorage.getItem('admin_theme'); return ALL_THEMES.some(t => t.id === v) ? v : null; } catch { return null; }
    });
    const [preview, setPreview] = useState(null);
    const [sysDark, setSysDark] = useState(() => { try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch { return true; } });
    const [company, setCompany] = useState(readCachedCompany);

    useEffect(() => {
        try {
            const mq = window.matchMedia('(prefers-color-scheme: dark)');
            const on = (e) => setSysDark(e.matches);
            mq.addEventListener('change', on);
            return () => mq.removeEventListener('change', on);
        } catch { return undefined; }
    }, []);
    useEffect(() => { if (theme) { try { localStorage.setItem('admin_theme', theme); } catch { /* ignore */ } } }, [theme]);
    useEffect(() => {
        let alive = true;
        fetchCompany(API).then(c => { if (alive) { setCompany(c); cacheCompany(c); } }).catch(() => {});
        return () => { alive = false; };
    }, [API]);

    const allowedThemes = ALL_THEMES.filter(t => t.group === 'work' || company.allow_special);
    const pickTheme = (id) => (allowedThemes.some(t => t.id === id) ? id : 'auto');
    const themeId = pickTheme(theme || company.default_theme || 'auto');
    const themeRef = useRef(themeId); themeRef.current = themeId;
    const allowedRef = useRef(allowedThemes); allowedRef.current = allowedThemes;
    const resolved = themeId === 'auto' ? (sysDark ? 'dark' : 'light') : themeId;
    const active = preview || resolved;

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
    useEffect(() => {
        const onKey = (e) => {
            const tag = (e.target.tagName || '').toLowerCase();
            if (['input', 'textarea', 'select'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
            if (e.key === 't' || e.key === 'T') setTheme(allowedRef.current[(allowedRef.current.findIndex(t => t.id === themeRef.current) + 1) % allowedRef.current.length].id);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    // Kiber mavzu: harakatlanuvchi neon sharlar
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
        ? (brandHex ? { hex: brandHex, ink: inkFor(brandHex) } : null)
        : ACCENTS.find(a => a.id === prefs.accent);
    const accentOn = active !== 'cyber' && active !== 'custom' && accentPick && accentPick.hex;
    const shellClass = `shell neo th-${active}${active === 'cyber' ? ' cyber' : ''}${prefs.motion ? '' : ' calm'}${prefs.density === 'compact' ? ' compact' : ''}`;
    const shellStyle = {
        position: 'relative', overflow: 'hidden',
        ...(active === 'custom' ? customVars(prefs.customBg, prefs.customAccent) : {}),
        ...(accentOn ? { '--t-accent': accentPick.hex, '--t-ink': accentPick.ink } : {}),
    };
    return { prefs, setPref, theme, setTheme, preview, setPreview, sysDark, company, setCompany, allowedThemes, themeId, active, applyTheme, cycleTheme, orbsBox, orbRefs, brandHex, shellClass, shellStyle };
}

// Orqa fon qatlamlari (Cyber / Musiqa / Daftar)
export function ThemeBg({ kit }) {
    const { active, prefs, orbsBox, orbRefs } = kit;
    return (
        <>
            {active === 'music' && <MusicBg />}
            {active === 'daftar' && <DaftarBg />}
            {active === 'cyber' && prefs.motion && <div ref={orbsBox} className="cy-bg" aria-hidden="true">
                {ORBS.map((o, i) => (
                    <div key={i} ref={el => { orbRefs.current[i] = el; }} className="cy-orb"
                        style={{ width: o.size, height: o.size, background: `radial-gradient(circle, rgba(${o.c},${o.a}) 0%, rgba(${o.c},0) 68%)` }} />
                ))}
                {prefs.hud && <CyberHud />}
            </div>}
        </>
    );
}

export function ThemeGallery({ kit }) {
    const { allowedThemes, themeId, applyTheme, setPreview, prefs, setPref, brandHex, active } = kit;
    return (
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
}
