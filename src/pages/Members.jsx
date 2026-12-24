import { Fragment, useState } from 'react';
import api from '../api';
import useApi from './useApi';
import Contacts from './Contacts';

const ROLES = { owner: 'Owner', admin: 'Admin', teacher: "O'qituvchi", student: "O'quvchi" };

function Members({ base, role }) {
    const [page, setPage] = useState(1);
    const { data: list, message, run } = useApi(`${base}/members?page=${page}`, { data: [], last_page: 1 });
    const [form, setForm] = useState({ name: '', email: '', role: 'student' });
    const [note, setNote] = useState('');
    const [open, setOpen] = useState(null);
    const allowed = role === 'owner' ? ['admin', 'teacher', 'student'] : ['teacher', 'student'];

    const send = async (action, ok) => {
        setNote('');
        return run(async () => {
            const res = await action();
            setNote(res.data.mail_sent === false ? 'Saqlandi, lekin email yuborilmadi' : ok);
        });
    };

    const add = async (e) => {
        e.preventDefault();
        if (await send(() => api.post(`${base}/members`, form), "Qo'shildi")) setForm({ ...form, name: '', email: '' });
    };

    return (
        <>
            <form className="row" onSubmit={add}>
                <input placeholder="Ism" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    {allowed.map((r) => <option key={r} value={r}>{ROLES[r]}</option>)}
                </select>
                <button>Taklif qilish</button>
            </form>
            {(message || note) && <p role="status">{message || note}</p>}
            <table>
                <tbody>
                    {list.data.map((m) => (
                        <Fragment key={m.id}>
                            <tr>
                                <td>{m.name}<br /><small>{m.email}</small></td>
                                <td>{ROLES[m.role]}</td>
                                <td>
                                    {m.role === 'student' && <button onClick={() => setOpen(open === m.id ? null : m.id)}>Kontaktlar</button>}
                                    {!m.activated && allowed.includes(m.role) && <button onClick={() => send(() => api.post(`${base}/members/${m.id}/invite`), 'Qayta yuborildi')}>Qayta yuborish</button>}
                                </td>
                                <td>{allowed.includes(m.role) && <button onClick={() => window.confirm(`${m.name} o'chirilsinmi?`) && send(() => api.delete(`${base}/members/${m.id}`), "O'chirildi")}>O'chirish</button>}</td>
                            </tr>
                            {open === m.id && <tr><td colSpan={4}><Contacts url={`${base}/students/${m.id}/contacts`} /></td></tr>}
                        </Fragment>
                    ))}
                </tbody>
            </table>
            {list.last_page > 1 && (
                <div>
                    <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Oldingi</button>{' '}
                    {page} / {list.last_page}{' '}
                    <button disabled={page >= list.last_page} onClick={() => setPage(page + 1)}>Keyingi</button>
                </div>
            )}
        </>
    );
}

export default Members;
