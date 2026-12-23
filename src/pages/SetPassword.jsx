import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorText } from '../api';
import './form.css';

function SetPassword() {
    const { token } = useParams();
    const [form, setForm] = useState({ password: '', password_confirmation: '' });
    const [message, setMessage] = useState('');
    const [done, setDone] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post('password/set', { token, ...form });
            localStorage.removeItem('token');
            setDone(true);
            setMessage(data.message);
        } catch (err) {
            setMessage(errorText(err));
        }
    };

    return (
        <form className="box" onSubmit={submit}>
            <h2>Yangi parol</h2>
            {!done && ['password', 'password_confirmation'].map((k) => (
                <input key={k} type="password" minLength={8} required autoComplete="new-password"
                    placeholder={k === 'password' ? 'Parol (kamida 8 belgi)' : 'Parolni takrorlang'}
                    value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            ))}
            {message && <p role="status">{message}</p>}
            {!done && <button>Saqlash</button>}
            <Link to="/login">Kirish sahifasi</Link>
        </form>
    );
}

export default SetPassword;
