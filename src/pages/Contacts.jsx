import { useState } from 'react';
import api from '../api';
import useApi from './useApi';

function Contacts({ url }) {
    const { data: rows, message, run } = useApi(url);
    const [form, setForm] = useState({ name: '', relation: '', phone: '' });

    return (
        <div>
            <form className="row" onSubmit={async (e) => { e.preventDefault(); if (await run(() => api.post(url, form))) setForm({ name: '', relation: '', phone: '' }); }}>
                <input placeholder="Ism" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <input placeholder="Kim (ona, ota...)" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} />
                <input type="tel" placeholder="Telefon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                <button>Qo'shish</button>
            </form>
            {message && <p role="alert">{message}</p>}
            {rows.map((c) => (
                <p key={c.id}>
                    {c.name}{c.relation && ` (${c.relation})`}: <a href={`tel:${c.phone}`}>{c.phone}</a>{' '}
                    <button onClick={() => run(() => api.delete(`${url}/${c.id}`))}>O'chirish</button>
                </p>
            ))}
        </div>
    );
}

export default Contacts;
