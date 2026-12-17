// Kompaniya brendi: serverdan olinadi (hamma ko'radi), admin o'zgartiradi.
// Server javob bermasa, oxirgi saqlangan nusxa (localStorage) ishlatiladi.
export const DEFAULT_COMPANY = {
    name: 'SmartEdu', tagline: 'Learning Center', brand_color: null, logo: null,
    phone: '', email: '', address: '', website: '', hours: '', telegram: '', instagram: '',
    default_theme: 'auto', allow_special: true,
};
const KEY = 'company_cache';

export function readCachedCompany() {
    try { return { ...DEFAULT_COMPANY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { ...DEFAULT_COMPANY }; }
}
export function cacheCompany(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* katta logo sig'masa — e'tiborsiz */ }
}
export async function fetchCompany(api) {
    const r = await fetch(`${api}/company`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('company');
    return { ...DEFAULT_COMPANY, ...(await r.json()) };
}
export async function saveCompany(api, token, patch) {
    const r = await fetch(`${api}/admin/company`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(patch),
    });
    if (!r.ok) throw new Error(String(r.status));
    return { ...DEFAULT_COMPANY, ...(await r.json()) };
}

// Brend rangi ustidagi matn rangi (oq yoki to'q) — kontrast uchun
export function inkFor(hex) {
    const h = (hex || '#000000').replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#10131a' : '#ffffff';
}

// Logoni ~256px gacha kichraytirib, data URL qaytaradi
export function shrinkLogo(file, max = 256) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            const k = Math.min(1, max / Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            resolve(c.toDataURL('image/png'));
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img')); };
        img.src = url;
    });
}
