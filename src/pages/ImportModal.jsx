import { useState } from 'react';
import { Download, X } from 'lucide-react';
import api, { errorText } from '../api';
import { readTable, toRows } from './importParse';

const CHUNK = 20;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ImportModal({ role, onClose, onDone }) {
    const student = role === 'student';
    const who = student ? "o'quvchi" : "o'qituvchi";
    const [rows, setRows] = useState([]);
    const [invite, setInvite] = useState(false);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(null);
    const [results, setResults] = useState(null);
    const busy = progress !== null;

    const seen = new Set();
    const checked = rows.map((r) => {
        let problem = !r.name ? "Ism yo'q" : !EMAIL.test(r.email) ? "Email noto'g'ri" : seen.has(r.email) ? 'Email faylda takrorlangan' : '';
        seen.add(r.email);
        return { ...r, problem };
    });
    const good = checked.filter((r) => !r.problem);

    const template = () => {
        const head = student ? 'Ism;Email;Telefon;Ota-ona telefoni;Guruh' : 'Ism;Email';
        const sample = student ? 'Aziza Karimova;aziza@example.com;+998901234567;+998907654321;' : 'Farruhjon Aminov;farruh@example.com';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([`\ufeff${head}\n${sample}\n`], { type: 'text/csv;charset=utf-8' }));
        a.download = student ? 'oquvchilar-namuna.csv' : 'oqituvchilar-namuna.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };

    const pick = async (e) => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        setError(''); setRows([]); setResults(null);
        try {
            const list = toRows(await readTable(file));
            if (!list.length) throw new Error("Faylda ma'lumot qatori yo'q");
            if (list.length > 1000) throw new Error("Bir faylda ko'pi bilan 1000 qator bo'lsin");
            setRows(list);
        } catch (err) {
            setError(err.message || "Faylni o'qib bo'lmadi");
        }
    };

    const start = async () => {
        const done = [];
        setError(''); setProgress(0);
        try {
            for (let i = 0; i < good.length; i += CHUNK) {
                const part = good.slice(i, i + CHUNK);
                const { data } = await api.post('admin/import', { role, send_invites: invite, rows: part });
                data.results.forEach((r, j) => done.push({ ...part[j], ...r }));
                setProgress(done.length);
            }
        } catch (err) {
            setError(`${errorText(err)}. ${done.length} ta qator bajarildi, faylni qayta yuklasangiz qolganlari qo'shiladi.`);
        }
        setProgress(null);
        setResults(done);
        onDone();
    };

    const count = (s) => results.filter((r) => r.status === s).length;

    return (
        <div className="modal-bg" onClick={() => !busy && onClose()}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-head">
                    <h3>{student ? "O'quvchilarni" : "O'qituvchilarni"} import qilish</h3>
                    <button className="icon-btn" onClick={onClose} disabled={busy} aria-label="Yopish"><X size={18} /></button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '70vh', overflowY: 'auto', padding: '4px 2px' }}>
                    {error && <div className="banner">{error}</div>}
                    {results ? (
                        <>
                            <p><b>{count('added')}</b> ta qo'shildi, <b>{count('skipped')}</b> ta oldin bor, <b>{count('error')}</b> ta xato.</p>
                            {results.filter((r) => r.note).map((r) => <p key={r.email} className="muted">{r.name} ({r.email}): {r.note}</p>)}
                            <button className="btn primary" onClick={onClose}>Yopish</button>
                        </>
                    ) : (
                        <>
                            <p className="muted">Excel (.xlsx) yoki CSV. Majburiy ustunlar: <b>Ism, Email</b>.{student && ' Ixtiyoriy: Telefon, Ota-ona telefoni, Guruh.'}</p>
                            <button className="btn ghost" onClick={template}><Download size={16} /> Namuna fayl</button>
                            <input type="file" accept=".xlsx,.csv,.txt" onChange={pick} disabled={busy} />
                            {rows.length > 0 && (
                                <>
                                    <p><b>{good.length}</b> ta {who} qo'shishga tayyor{good.length < rows.length && `, ${rows.length - good.length} ta qatorda xato (o'tkazib yuboriladi)`}.</p>
                                    <div className="table-wrap" style={{ maxHeight: 220, overflow: 'auto', flexShrink: 0 }}><table>
                                        <thead><tr><th>Ism</th><th>Email</th>{student && <th>Guruh</th>}<th>Holat</th></tr></thead>
                                        <tbody>{[...checked].sort((a, b) => !a.problem - !b.problem).slice(0, 50).map((r, i) => (
                                            <tr key={i}><td>{r.name}</td><td>{r.email}</td>{student && <td>{r.group}</td>}<td style={{ color: r.problem ? '#ef4444' : '#22c55e' }}>{r.problem || 'Tayyor'}</td></tr>
                                        ))}</tbody>
                                    </table></div>
                                    <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} disabled={busy} style={{ width: 'auto' }} /> Taklif xatini hozir yuborish</label>
                                    <p className="muted" style={{ fontSize: 12 }}>Kuniga taxminan 300 ta xat yuborish mumkin, kirish kodlari ham shunga kiradi. Keyin yuborsa ham bo'ladi.</p>
                                    <button className="btn primary" onClick={start} disabled={busy || !good.length}>{busy ? `Qo'shilmoqda ${progress}/${good.length}...` : `${good.length} ta qo'shish`}</button>
                                </>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
