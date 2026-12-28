import { useState } from 'react';
import { CheckCircle2, ChevronDown, Download, FileSpreadsheet, Trash2, UploadCloud, X } from 'lucide-react';
import api, { errorText } from '../api';
import { analyze, readTable } from './importParse';
import './import.css';

const CHUNK = 20;
const PAGE = 40;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/;
const TYPOS = { 'gmail.con': 'gmail.com', 'gmail.co': 'gmail.com', 'gmial.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.comm': 'gmail.com', 'mail.con': 'mail.com', 'mail.r': 'mail.ru' };
const STATUS = { error: 'Xato', warn: 'Diqqat', exists: 'Bazada bor', ready: 'Tayyor' };

// Har bir qatorni tekshiradi: holat, sabab va (bo'lsa) tayyor tuzatish
function check(rows, existing, groups, student) {
    const seen = new Set();
    return rows.map((r) => {
        const errors = [], warns = [];
        let fix = null;
        if (r.name.trim().length < 2) errors.push('Ism yozilmagan');
        else if (/\d|@/.test(r.name)) warns.push('Ismda raqam yoki belgi bor');
        const domain = r.email.split('@')[1];
        if (!r.email) errors.push('Email yozilmagan');
        else if (!EMAIL.test(r.email)) errors.push("Email noto'g'ri yozilgan");
        else if (seen.has(r.email)) errors.push('Bu email faylda takrorlangan');
        if (TYPOS[domain]) { warns.push(`"${domain}" xato yozilganga o'xshaydi`); fix = r.email.replace(domain, TYPOS[domain]); }
        if (domain === 'example.com') warns.push('Sinov manzili, xat yetib bormaydi');
        if (r.group && !groups.has(r.group.trim().toLowerCase())) warns.push(`"${r.group}" guruhi yo'q, guruhsiz qo'shiladi`);
        if (r.phone.length > 30 || r.parent_phone.length > 30) errors.push('Telefon juda uzun');
        seen.add(r.email);
        const status = errors.length ? 'error' : existing.has(r.email) ? 'exists' : warns.length ? 'warn' : 'ready';
        return { ...r, status, fix, reason: status === 'exists' ? "Markazda bor, qayta qo'shilmaydi" : [...errors, ...warns].join('. ') };
    });
}

export default function ImportModal({ role, existingEmails, groupNames, canGroups, onClose, onDone }) {
    const student = role === 'student';
    const who = student ? "o'quvchi" : "o'qituvchi";
    const [file, setFile] = useState(null); // {name, used, ignored, notes}
    const [rows, setRows] = useState([]);
    const [filter, setFilter] = useState('all');
    const [kept, setKept] = useState([]); // shu filtrda tahrirlangan qatorlar
    const [limit, setLimit] = useState(PAGE);
    const [guide, setGuide] = useState(true);
    const [drag, setDrag] = useState(false);
    const [invite, setInvite] = useState(false);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(null);
    const [results, setResults] = useState(null);
    const busy = progress !== null;

    const groups = new Map(groupNames.map((n) => [n.trim().toLowerCase(), n]));
    const checked = check(rows, new Set(existingEmails.map((e) => String(e || '').toLowerCase())), groups, student);
    const count = (s) => checked.filter((r) => r.status === s).length;
    const good = checked.filter((r) => r.status === 'ready' || r.status === 'warn');
    // Tuzatilgan qator filtrdan sakrab chiqib ketmasin (bosishlar adashadi)
    const shown = checked.filter((r) => filter === 'all' || r.status === filter || kept.includes(r.id));
    const extra = student && file && (file.has.phone !== undefined || file.has.parent_phone !== undefined);

    const close = () => {
        if (busy) return;
        if (rows.length && !results && !window.confirm("Yopilsa, tekshirilgan ro'yxat va o'zgarishlar yo'qoladi. Yopilsinmi?")) return;
        onClose();
    };

    const template = () => {
        const head = student ? 'Ism;Email;Telefon;Ota-ona telefoni;Guruh' : 'Ism;Email;Guruh';
        const sample = student ? 'Aziza Karimova;aziza@gmail.com;+998901234567;+998907654321;' : 'Farruhjon Aminov;farruh@gmail.com;';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([`\ufeff${head}\n${sample}\n`], { type: 'text/csv;charset=utf-8' }));
        a.download = student ? 'oquvchilar-namuna.csv' : 'oqituvchilar-namuna.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };

    const load = async (picked) => {
        if (!picked || busy) return;
        if (rows.length && !window.confirm("Hozirgi ro'yxat o'rniga yangi fayl yuklansinmi?")) return;
        setError(''); setRows([]); setFile(null); setResults(null); setFilter('all'); setLimit(PAGE);
        try {
            const info = analyze(await readTable(picked));
            if (info.rows.length > 1000) throw new Error("Bir faylda ko'pi bilan 1000 qator bo'lsin");
            if (!student && info.has.parent_phone !== undefined) {
                info.notes.push("Faylda ota-ona ustuni bor. Bu o'quvchilar ro'yxati emasmi? Hozir o'qituvchi sifatida qo'shiladi.");
            }
            setFile({ name: picked.name, ...info });
            setRows(info.rows);
            setGuide(false);
        } catch (err) {
            setError(err.message || "Faylni o'qib bo'lmadi. Excel (.xlsx) yoki CSV ekanini tekshiring.");
        }
    };

    const set = (id, key, value) => setRows((list) => list.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
    const keep = (id) => setKept((list) => (list.includes(id) ? list : [...list, id]));
    const input = (r, key, label, props) => (
        <label>
            <span>{label}</span>
            <input value={r[key]} onFocus={() => keep(r.id)}
                onChange={(e) => set(r.id, key, key === 'email' ? e.target.value.replace(/\s/g, '').toLowerCase() : e.target.value)} {...props} />
        </label>
    );

    const start = async () => {
        const done = [];
        setError(''); setProgress(0);
        try {
            for (let i = 0; i < good.length; i += CHUNK) {
                const part = good.slice(i, i + CHUNK);
                const { data } = await api.post('admin/import', { role, send_invites: invite, rows: part.map(({ name, email, phone, parent_phone, group }) => ({ name, email, phone, parent_phone, group })) });
                data.results.forEach((r, j) => done.push({ ...part[j], ...r, result: r.status }));
                setProgress(done.length);
            }
        } catch (err) {
            setError(`${errorText(err)}. ${done.length} ta qator bajarildi, qolganini qayta urinib ko'ring.`);
        }
        setProgress(null);
        setResults(done);
        onDone();
    };

    // Natijadan keyin: qo'shilmagan qatorlar tahrirlash uchun qaytadi
    const left = results ? checked.filter((r) => !results.some((d) => d.id === r.id && d.result !== 'error')) : [];
    const total = (s) => results.filter((r) => r.result === s).length;

    return (
        <div className="modal-bg">
            <div className="modal imp">
                <div className="modal-head">
                    <h3>{student ? "O'quvchilarni" : "O'qituvchilarni"} import qilish</h3>
                    <button className="icon-btn" onClick={close} disabled={busy} aria-label="Yopish"><X size={18} /></button>
                </div>

                {error && <div className="imp-note bad">{error}</div>}

                {results ? (
                    <div className="imp-done">
                        <CheckCircle2 size={44} />
                        <p><b>{total('added')}</b> ta {who} qo'shildi</p>
                        <p className="imp-muted">{total('skipped')} ta oldin bor edi, {total('error')} ta xato</p>
                        {results.filter((r) => r.note).map((r) => <p key={r.id} className="imp-muted">{r.name}: {r.note}</p>)}
                        <div className="imp-actions">
                            {left.length > 0 && <button className="btn ghost" onClick={() => { setRows(left); setResults(null); setFilter('all'); }}>Qolgan {left.length} ta qatorni tuzatish</button>}
                            <button className="btn primary" onClick={onClose}>Tayyor</button>
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="imp-guide">
                            <button type="button" onClick={() => setGuide(!guide)} aria-expanded={guide}>Qanday tayyorlanadi? <ChevronDown size={16} style={{ transform: guide ? 'rotate(180deg)' : 'none' }} /></button>
                            {guide && (
                                <div>
                                    <ol>
                                        <li>Namuna faylni yuklab, Excel'da to'ldiring.</li>
                                        <li>Faylni shu yerga tashlang. Har bir qator tekshiriladi.</li>
                                        <li>Xato qatorlarni shu oynaning o'zida tuzating va qo'shing.</li>
                                    </ol>
                                    <dl>
                                        <dt>Ism *</dt><dd>Ism va familiya, masalan: Aziza Karimova</dd>
                                        <dt>Email *</dt><dd>Har kimda o'ziniki. Login shu orqali bo'ladi.</dd>
                                        {student && <><dt>Telefon, Ota-ona telefoni</dt><dd>Ixtiyoriy, +998901234567</dd></>}
                                        <dt>Guruh</dt><dd>Ixtiyoriy. Oldin ochilgan guruh nomi{groupNames.length ? `: ${groupNames.slice(0, 5).join(', ')}` : ''}. Faylsiz, shu oynada ham tanlasa bo'ladi.</dd>
                                    </dl>
                                    <button type="button" className="btn ghost sm" onClick={template}><Download size={15} /> Namuna fayl</button>
                                </div>
                            )}
                        </div>

                        <label className={`imp-drop ${drag ? 'on' : ''} ${file ? 'small' : ''}`}
                            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
                            onDrop={(e) => { e.preventDefault(); setDrag(false); load(e.dataTransfer.files[0]); }}>
                            {file ? <FileSpreadsheet size={20} /> : <UploadCloud size={30} />}
                            <span>{file ? <><b>{file.name}</b><small>Boshqa fayl tanlash</small></> : <><b>Faylni tanlang yoki shu yerga tashlang</b><small>.xlsx yoki .csv</small></>}</span>
                            <input type="file" accept=".xlsx,.csv,.txt" onChange={(e) => { load(e.target.files[0]); e.target.value = ''; }} />
                        </label>

                        {file && (
                            <>
                                <p className="imp-muted">Topilgan ustunlar: <b>{file.used.join(', ')}</b>.{file.ignored.length > 0 && <> Hisobga olinmaydi: {file.ignored.join(', ')}.</>}</p>
                                {file.notes.map((n) => <div key={n} className="imp-note">{n}</div>)}

                                <div className="imp-chips">
                                    {[['all', 'Hammasi', checked.length], ...Object.entries(STATUS).map(([k, l]) => [k, l, count(k)])]
                                        .filter(([k, , n]) => k === 'all' || n || filter === k)
                                        .map(([k, l, n]) => <button key={k} type="button" className={`${k} ${filter === k ? 'on' : ''}`} onClick={() => { setFilter(k); setKept([]); setLimit(PAGE); }}>{l} <b>{n}</b></button>)}
                                </div>

                                {canGroups && groupNames.length > 0 && (
                                    <label className="imp-all">Hammasiga bitta guruh:
                                        <select value="" onChange={(e) => { const v = e.target.value; setRows((list) => list.map((r) => ({ ...r, group: v === '-' ? '' : v }))); }}>
                                            <option value="">Tanlang...</option>
                                            {groupNames.map((g) => <option key={g} value={g}>{g}</option>)}
                                            <option value="-">Guruhsiz</option>
                                        </select>
                                    </label>
                                )}

                                <div className="imp-list">
                                    {shown.slice(0, limit).map((r) => (
                                        <div key={r.id} className={`imp-row ${r.status}`}>
                                            <div className="imp-fields">
                                                {input(r, 'name', 'Ism', { placeholder: 'Ism familiya' })}
                                                {input(r, 'email', 'Email', { placeholder: 'email@gmail.com', inputMode: 'email', autoCapitalize: 'off' })}
                                                {canGroups && (groupNames.length > 0 || r.group) && (
                                                    <label><span>Guruh</span>
                                                        <select value={groups.get(r.group.trim().toLowerCase()) ?? r.group} onFocus={() => keep(r.id)} onChange={(e) => set(r.id, 'group', e.target.value)}>
                                                            <option value="">Guruhsiz</option>
                                                            {r.group && !groups.has(r.group.trim().toLowerCase()) && <option value={r.group}>{r.group} (yo'q)</option>}
                                                            {groupNames.map((g) => <option key={g} value={g}>{g}</option>)}
                                                        </select>
                                                    </label>
                                                )}
                                                {extra && <>{input(r, 'phone', 'Telefon', { inputMode: 'tel' })}{input(r, 'parent_phone', 'Ota-ona telefoni', { inputMode: 'tel' })}</>}
                                            </div>
                                            <div className="imp-status">
                                                <em>{STATUS[r.status]}</em>
                                                <span>{r.reason}</span>
                                                {r.fix && <button type="button" onClick={() => { keep(r.id); set(r.id, 'email', r.fix); }}>{r.fix} ga tuzatish</button>}
                                                <button type="button" className="del" onClick={() => setRows((list) => list.filter((x) => x.id !== r.id))} aria-label="Qatorni olib tashlash" title="Qatorni olib tashlash"><Trash2 size={15} /></button>
                                            </div>
                                        </div>
                                    ))}
                                    {!shown.length && <p className="imp-muted">Bu bo'limda qator yo'q.</p>}
                                    {shown.length > limit && <button type="button" className="btn ghost sm" onClick={() => setLimit(limit + PAGE)}>Yana {Math.min(PAGE, shown.length - limit)} ta ko'rsatish</button>}
                                </div>

                                <div className="imp-foot">
                                    <label><input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} disabled={busy} /> Taklif xatini hozir yuborish <small>(kuniga ~300 ta xat, kirish kodlari ham shunga kiradi)</small></label>
                                    <button className="btn primary" onClick={start} disabled={busy || !good.length}>
                                        {busy ? `Qo'shilmoqda ${progress}/${good.length}...` : `${good.length} ta ${who}ni qo'shish`}
                                    </button>
                                    {count('error') > 0 && <p className="imp-muted">{count('error')} ta xato qator qo'shilmaydi.</p>}
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
