// Excel/CSV faylni {name, email, phone, parent_phone, group} qatorlariga aylantiradi
const norm = (v) => String(v ?? '').toLowerCase().replace(/[‘’ʻʼ`']/g, '').replace(/[^a-zа-яё0-9]+/g, ' ').trim();

export const LABELS = { name: 'Ism', surname: 'Familiya', email: 'Email', phone: 'Telefon', parent_phone: 'Ota-ona telefoni', group: 'Guruh' };

// Sarlavha matnidan ustun turini topadi ("E-mail manzili", "F.I.Sh", "Tel raqami" ham)
function kind(header) {
    const h = norm(header);
    if (!h) return null;
    if (/mail|pochta|почта/.test(h)) return 'email';
    if (/^(ota|ona|parent)/.test(h) && !/ism|fio/.test(h)) return 'parent_phone';
    if (/^(tel|phone|raqam|телефон)/.test(h)) return 'phone';
    if (/guruh|group|группа/.test(h)) return 'group';
    if (/^(ism|fio|f i sh|fish|name|full name|toliq ism|фио|имя)|(oquvchi|oqituvchi)( ism| fio| f i|$)|familiya( va)? ism/.test(h)) return 'name';
    if (/^(familiya|surname|фамилия)/.test(h)) return 'surname';
    return null;
}

const columns = (row) => {
    const at = {};
    row.forEach((c, i) => { const k = kind(c); if (k && at[k] === undefined) at[k] = i; });
    return at;
};

export function analyze(table) {
    const rows = table.filter((r) => r.some((c) => String(c ?? '').trim()));
    if (!rows.length) throw new Error("Fayl bo'sh");

    // Sarlavha birinchi qatorda bo'lmasligi mumkin (tepasida nom yozilgan bo'ladi)
    let headAt = rows.slice(0, 10).findIndex((r) => { const k = Object.keys(columns(r)); return k.length >= 2 || (k[0] === 'name' && r.length === 1); });
    const at = headAt < 0 ? {} : columns(rows[headAt]);
    const body = rows.slice(headAt + 1);
    const width = Math.max(...rows.map((r) => r.length));
    const notes = [];

    if (at.email === undefined) {
        for (let i = 0; i < width; i++) {
            if (body.filter((r) => String(r[i] ?? '').includes('@')).length > body.length / 2) { at.email = i; break; }
        }
    }
    if (at.name === undefined && at.surname === undefined && at.email !== undefined) {
        for (let i = 0; i < width; i++) {
            if (!Object.values(at).includes(i) && body.filter((r) => /^\p{L}[\p{L} .'‘’ʻʼ`-]+$/u.test(String(r[i] ?? '').trim())).length > body.length / 2) { at.name = i; break; }
        }
    }
    if (at.name === undefined && at.surname === undefined) {
        const found = rows[0].map((c) => String(c ?? '').trim()).filter(Boolean).slice(0, 6).join(', ');
        throw new Error(`Bu odamlar ro'yxatiga o'xshamaydi: "Ism" ustuni topilmadi. Fayldagi birinchi qator: ${found}`);
    }
    if (headAt < 0) notes.push("Sarlavha qatori topilmadi, ustunlar mazmuniga qarab aniqlandi. Natijani tekshiring.");
    if (at.email === undefined) notes.push("Email ustuni topilmadi. Emaillarni pastda qo'lda yozishingiz mumkin.");

    const used = new Set(Object.values(at));
    const ignored = headAt < 0 ? [] : rows[headAt].filter((c, i) => !used.has(i)).map((c) => String(c ?? '').trim()).filter(Boolean);

    const list = body.map((r, id) => {
        const get = (k) => (at[k] === undefined ? '' : String(r[at[k]] ?? '').trim());
        return {
            id,
            name: [get('name'), get('surname')].filter(Boolean).join(' ').replace(/\s+/g, ' '),
            email: get('email').replace(/\s+/g, '').toLowerCase(),
            phone: get('phone'), parent_phone: get('parent_phone'), group: get('group'),
        };
    });
    if (!list.length) throw new Error("Sarlavhadan keyin ma'lumot qatori yo'q");
    return { rows: list, used: Object.keys(at).map((k) => LABELS[k]), has: at, ignored, notes };
}

export function parseCsv(text) {
    const first = text.split(/\r?\n/, 1)[0];
    const sep = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    const out = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c !== '"') cell += c;
            else if (text[i + 1] === '"') { cell += '"'; i++; }
            else quoted = false;
        } else if (c === '"') quoted = true;
        else if (c === sep) { row.push(cell); cell = ''; }
        else if (c === '\n') { row.push(cell); out.push(row); row = []; cell = ''; }
        else if (c !== '\r') cell += c;
    }
    if (cell || row.length) out.push([...row, cell]);
    return out;
}

export async function readTable(file) {
    if (/\.xlsx$/i.test(file.name)) {
        const { default: readXlsx } = await import('read-excel-file/browser');
        const result = await readXlsx(file);
        return Array.isArray(result[0]) ? result : result[0]?.data ?? [];
    }
    if (!/\.(csv|txt)$/i.test(file.name)) throw new Error('Faqat .xlsx yoki .csv fayl yuklang');
    const bytes = await file.arrayBuffer();
    let text;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch { text = new TextDecoder('windows-1251').decode(bytes); } // Excel'ning eski CSV'si
    return parseCsv(text.replace(/^\ufeff/, ''));
}
