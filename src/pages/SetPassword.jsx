import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CircleCheck, Lock, ShieldCheck } from 'lucide-react';
import api, { errorText } from '../api';
import { startSession } from '../session';
import { AuthLayout, Field, Notice, Submit } from './AuthLayout';

function SetPassword() {
    const { token } = useParams();
    const invite = useSearchParams()[0].get('t') === 'invite';
    const [form, setForm] = useState({ password: '', password_confirmation: '' });
    const [error, setError] = useState('');
    const [expired, setExpired] = useState(false);
    const [done, setDone] = useState(false);
    const [busy, setBusy] = useState(false);

    const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setError(''); };

    const submit = async (e) => {
        e.preventDefault();
        if (form.password !== form.password_confirmation) return setError('Parollar bir xil emas');
        setBusy(true);
        setError('');
        try {
            localStorage.removeItem('token');
            const { data } = await api.post('password/set', { token, ...form });
            if (data.token) startSession(data);
            else setDone(true);
        } catch (err) {
            setExpired((err.response?.data?.message || '').startsWith('Havola'));
            setError(errorText(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthLayout icon={done ? CircleCheck : ShieldCheck}
            title={done ? "Parol o'rnatildi" : invite ? 'Xush kelibsiz!' : "Yangi parol o'rnating"}
            subtitle={done ? 'Endi email va yangi parolingiz bilan kirishingiz mumkin.' : invite ? "Hisobingizga kirish uchun parol o'ylab toping." : 'Parol kamida 8 ta belgidan iborat bo\'lsin.'}
            back="/login" backText="Kirish sahifasi">
            {done ? (
                // To'liq qayta yuklash: App eski tokenni unutadi
                <form><a href="/login" className="auth-submit">Tizimga kirish</a></form>
            ) : (
                <form onSubmit={submit}>
                    <Notice>{error}</Notice>
                    {expired && <Link to="/forgot" className="auth-link">Yangi havola olish</Link>}
                    <Field label="Yangi parol (kamida 8 belgi)" icon={Lock} type="password" minLength={8} autoComplete="new-password" value={form.password} onChange={set('password')} />
                    <Field label="Parolni takrorlang" icon={Lock} type="password" minLength={8} autoComplete="new-password" value={form.password_confirmation} onChange={set('password_confirmation')} />
                    <Submit busy={busy}>Saqlash</Submit>
                </form>
            )}
        </AuthLayout>
    );
}

export default SetPassword;
