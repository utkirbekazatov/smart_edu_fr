// O'qituvchi/o'quvchi panellari uchun umumiy mavzular ro'yxati (hozircha faqat "Oddiy" mavzular)
import { Moon, Sun, Contrast, BookOpen, Building2 } from 'lucide-react';

export const BASIC_THEMES = [
    { id: 'auto', label: 'Kompaniya', tag: 'Brend rangi · qurilmaga moslashadi', icon: Building2, dot: ['#0b0d11', '#f3f1ec'] },
    { id: 'dark', label: 'Graphite', tag: 'Sokin va chuqur qora', icon: Moon, dot: ['#10131a', '#7c93ff'] },
    { id: 'light', label: 'Porcelain', tag: "Iliq va toza yorug'lik", icon: Sun, dot: ['#ffffff', '#4f46e5'] },
    { id: 'midnight', label: 'Midnight', tag: 'Chinakam qora, amber aksent', icon: Contrast, dot: ['#000000', '#f5a524'] },
    { id: 'doska', label: 'Doska', tag: 'Maktab doskasi ranglari', icon: BookOpen, dot: ['#1f3a30', '#f2e8a0'] },
];

export function readThemeChoice() {
    try { const v = localStorage.getItem('admin_theme'); return BASIC_THEMES.some(t => t.id === v) ? v : null; } catch { return null; }
}
export function saveThemeChoice(id) {
    try { localStorage.setItem('admin_theme', id); } catch { /* ignore */ }
}
