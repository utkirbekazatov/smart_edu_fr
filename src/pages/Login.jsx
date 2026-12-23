import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';
import './form.css';

function Login() {
    const [form, setForm] = useState({ email: '', password: '', code: '', remember: false });
    const [step, setStep] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

    // Uxlab yotgan serverni oldindan uyg'otish
    useEffect(() => { api.get('ping').catch(() => {}); }, []);

    const deviceKey = `device:${form.email.trim().toLowerCase()}`;

    const finish = (data) => {
        if (data.device_token) localStorage.setItem(deviceKey, data.device_token);
        localStorage.setItem('token', data.token);
        window.location.assign('/app');
    };

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            const { data } = step
                ? await api.post('login/verify', { challenge: step.challenge, code: form.code, remember: form.remember })
                : await api.post('login', { email: form.email, password: form.password, device_token: localStorage.getItem(deviceKey) });
            if (data.two_factor) setStep(data);
            else finish(data);
        } catch (err) {
            setError(errorText(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <form className="box" onSubmit={submit}>
            <h2>Kirish</h2>
            {!step ? (
                <>
                    <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
                    <input type="password" placeholder="Parol" value={form.password} onChange={set('password')} required />
                </>
            ) : (
                <>
                    <p>{form.email} manziliga kod yuborildi.</p>
                    <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6 xonali kod" value={form.code} onChange={set('code')} required autoFocus />
                    {step.can_remember && (
                        <label><input type="checkbox" checked={form.remember} onChange={set('remember')} /> Bu qurilmani 30 kun eslab qol</label>
                    )}
                </>
            )}
            {error && <p role="alert">{error}</p>}
            <button disabled={busy}>{busy ? 'Kuting, server ishga tushmoqda...' : step ? 'Tasdiqlash' : 'Kirish'}</button>
            {step
                ? <button type="button" onClick={() => { setStep(null); setError(''); }}>Orqaga</button>
                : <Link to="/forgot">Parolni unutdingizmi?</Link>}
        </form>
    );
}

export default Login;
