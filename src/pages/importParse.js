// Excel/CSV faylni {name, email, phone, parent_phone, group} qatorlariga aylantiradi
const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/[‘’ʻʼ`']/g, '');

const COLUMNS = {
    name: ['ism', 'ism familiya', 'fio', 'f.i.sh', 'fish', 'name'],
    surname: ['familiya'],
    email: ['email', 'e-mail', 'pochta'],
    phone: ['telefon', 'tel', 'phone'],
    parent_phone: ['ota-ona telefoni', 'ota-ona telefon', 'ota-ona'],
    group: ['guruh', 'group'],
};

export function toRows(table) {
    const rows = table.filter((r) => r.some((c) => String(c ?? '').trim()));
    if (!rows.length) return [];
    const head = rows[0].map(norm);
    const at = Object.fromEntries(Object.entries(COLUMNS).map(([k, names]) => [k, head.findIndex((h) => names.map(norm).includes(h))]));
    if (at.name < 0 || at.email < 0) throw new Error('Birinchi qatorda "Ism" va "Email" ustunlari bo\'lishi kerak');
    return rows.slice(1).map((r) => {
        const get = (k) => (at[k] < 0 ? '' : String(r[at[k]] ?? '').trim());
        return {
            name: [get('name'), get('surname')].filter(Boolean).join(' '),
            email: get('email').toLowerCase(),
            phone: get('phone'), parent_phone: get('parent_phone'), group: get('group'),
        };
    });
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
