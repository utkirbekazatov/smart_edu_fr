import { useCallback, useEffect, useState } from 'react';
import api, { errorText } from '../api';
import './form.css';

const ROLES = { owner: 'Owner', admin: 'Admin', teacher: "O'qituvchi", student: "O'quvchi" };

function Members() {
    const [me, setMe] = useState(null);
    const [rows, setRows] = useState([]);
    const [page, setPage] = useState({ current: 1, last: 1 });
    const [form, setForm] = useState({ name: '', email: '', role: 'student' });
    const [message, setMessage] = useState('');

    // Hozircha birinchi boshqariladigan markaz ko'rsatiladi
    const mine = me?.memberships.find((m) => ['owner', 'admin'].includes(m.role));
    const base = mine ? `centers/${mine.center_id}/members` : null;

    const load = useCallback(async (p = 1) => {
        if (!base) return;
        const { data } = await api.get(base, { params: { page: p } });
        setRows(data.data);
        setPage({ current: data.current_page, last: data.last_page });
    }, [base]);

    useEffect(() => { api.get('me').then((r) => setMe(r.data)).catch((e) => setMessage(errorText(e))); }, []);
    useEffect(() => {
        if (!base) return;
        api.get(base).then(({ data }) => {
            setRows(data.data);
            setPage({ current: data.current_page, last: data.last_page });
        }).catch((e) => setMessage(errorText(e)));
    }, [base]);

    const run = async (action, ok) => {
        setMessage('');
        try {
            const res = await action();
            setMessage(res.data.mail_sent === false ? 'Saqlandi, lekin email yuborilmadi' : ok);
            await load(page.current);
            return true;
        } catch (e) {
            setMessage(errorText(e));
            return false;
        }
    };

    const add = async (e) => {
        e.preventDefault();
        if (await run(() => api.post(base, form), "Qo'shildi")) setForm({ ...form, name: '', email: '' });
    };

    const logout = async () => {
        await api.post('logout').catch(() => {});
        localStorage.removeItem('token');
        window.location.assign('/login');
    };

    if (!me) return <p className="box">{message || 'Yuklanmoqda...'}</p>;

    const allowed = mine?.role === 'owner' ? ['admin', 'teacher', 'student'] : ['teacher', 'student'];

    return (
        <div className="box wide">
            <h2>{mine?.center.name || me.memberships[0]?.center.name}</h2>
            <p>{me.user.name} ({me.user.email})</p>
            <button onClick={logout}>Chiqish</button>
            {message && <p role="status">{message}</p>}
            {!mine && <p>Guruh va darslar bo'limi keyingi bosqichda qo'shiladi.</p>}
            {mine && (
                <>
                    <form onSubmit={add} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        <input placeholder="Ism" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                            {allowed.map((r) => <option key={r} value={r}>{ROLES[r]}</option>)}
                        </select>
                        <button>Taklif qilish</button>
                    </form>
                    <table>
                        <tbody>
                            {rows.map((m) => (
                                <tr key={m.id}>
                                    <td>{m.name}<br /><small>{m.email}</small></td>
                                    <td>{ROLES[m.role]}</td>
                                    <td>{!m.activated && allowed.includes(m.role) && <button onClick={() => run(() => api.post(`${base}/${m.id}/invite`), 'Qayta yuborildi')}>Qayta yuborish</button>}</td>
                                    <td>{allowed.includes(m.role) && <button onClick={() => window.confirm(`${m.name} o'chirilsinmi?`) && run(() => api.delete(`${base}/${m.id}`), "O'chirildi")}>O'chirish</button>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {page.last > 1 && (
                        <div>
                            <button disabled={page.current <= 1} onClick={() => load(page.current - 1)}>Oldingi</button>{' '}
                            {page.current} / {page.last}{' '}
                            <button disabled={page.current >= page.last} onClick={() => load(page.current + 1)}>Keyingi</button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default Members;
