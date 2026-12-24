import { useState } from 'react';
import api from '../api';
import useApi from './useApi';

// Filial, xona va kurs uchun umumiy ro'yxat + forma
function Catalog({ base, type, fields }) {
    const { data: rows, message, run } = useApi(`${base}/${type}`);
    const [form, setForm] = useState({});
    const [editId, setEditId] = useState(null);
    const reset = () => { setForm({}); setEditId(null); };

    const submit = async (e) => {
        e.preventDefault();
        const ok = await run(() => (editId ? api.put(`${base}/${type}/${editId}`, form) : api.post(`${base}/${type}`, form)));
        if (ok) reset();
    };

    const show = (row, f) => (f.options ? f.options.find((o) => o.id === row[f.key])?.name : row[f.key]);

    return (
        <>
            <form className="row" onSubmit={submit}>
                {fields.map((f) => f.options ? (
                    <select key={f.key} required={f.required} value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                        <option value="">{f.label}</option>
                        {f.options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </select>
                ) : (
                    <input key={f.key} type={f.type || 'text'} min={f.type === 'number' ? 0 : undefined} placeholder={f.label} required={f.required}
                        value={form[f.key] ?? ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                ))}
                <button>{editId ? 'Saqlash' : "Qo'shish"}</button>
                {editId && <button type="button" onClick={reset}>Bekor qilish</button>}
            </form>
            {message && <p role="alert">{message}</p>}
            <table>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.id}>
                            <td>{row.name}<br /><small>{fields.slice(1).map((f) => show(row, f)).filter(Boolean).join(' · ')}</small></td>
                            <td><button onClick={() => { setEditId(row.id); setForm(Object.fromEntries(fields.map((f) => [f.key, row[f.key] ?? '']))); }}>Tahrirlash</button></td>
                            <td><button onClick={() => window.confirm(`${row.name} o'chirilsinmi?`) && run(() => api.delete(`${base}/${type}/${row.id}`))}>O'chirish</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {!rows.length && <p>Hozircha yo'q.</p>}
        </>
    );
}

export default Catalog;
