import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';
import { GraduationCap, KeyRound, Lock, Mail, MonitorSmartphone, ShieldCheck } from 'lucide-react';
import { startSession } from '../session';
import { AuthLayout, Field, Notice, Submit } from './AuthLayout';

// Telefonda pochtaga o'tib qaytganda sahifa qayta yuklanishi mumkin, shuning uchun
// kod bosqichi 5 daqiqa saqlanadi (parol saqlanmaydi)
const savedStep = () => {
    try {
        const s = JSON.parse(localStorage.getItem('login_step'));
        return s && s.until > Date.now() ? s : null;
    } catch { return null; }
};

function Login() {
    const [email, setEmail] = useState(() => savedStep()?.email || '');
    const [password, setPassword] = useState('');
    const [code, setCode] = useState('');
    const [remember, setRemember] = useState(false);
    const [step, setStep] = useState(savedStep);
    const [message, setMessage] = useState(() => (sessionStorage.getItem('session_ended') ? "Sessiya yopildi. Hisobingizga boshqa qurilmadan kirilgan bo'lishi mumkin." : ''));
    const [confirm, setConfirm] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Uxlab yotgan serverni oldindan uyg'otish
    useEffect(() => { sessionStorage.removeItem('session_ended'); api.get('ping').catch(() => {}); }, []);

    const deviceKey = `device:${email.trim().toLowerCase()}`;

    const finish = (data) => {
        if (data.device_token) localStorage.setItem(deviceKey, data.device_token);
        startSession(data);
    };

    const keepStep = (data) => {
        const next = { ...data, email, until: Date.now() + 5 * 60 * 1000 };
        localStorage.setItem('login_step', JSON.stringify(next));
        setStep(next);
    };

    const back = () => {
        localStorage.removeItem('login_step');
        setStep(null);
        setMessage('');
    };

    const handleLogin = async (e, force = false) => {
        e?.preventDefault();
        if (isLoading) return;
        setIsLoading(true);
        setIsSuccess(false);
        setMessage('');
        try {
            const { data } = step
                ? await api.post('login/verify', { challenge: step.challenge, code, remember })
                : await api.post('login', { email, password, force, device_token: localStorage.getItem(deviceKey) });
            setConfirm(Boolean(data.confirm_other_device));
            if (data.confirm_other_device) return;
            if (data.two_factor) {
                keepStep(data);
                setIsSuccess(true);
                setCode('');
                setMessage('');
            } else finish(data);
        } catch (error) {
            setMessage(errorText(error));
        } finally {
            setIsLoading(false);
        }
    };

    const resend = async () => {
        setIsLoading(true);
        setMessage('');
        try {
            const { data } = await api.post('login', { email, password, force: true });
            keepStep(data);
            setCode('');
            setIsSuccess(true);
            setMessage('Yangi kod yuborildi');
        } catch (error) {
            setIsSuccess(false);
            setMessage(errorText(error));
        } finally {
            setIsLoading(false);
        }
    };

    if (confirm) {
        return (
            <AuthLayout icon={MonitorSmartphone} title="Boshqa qurilmada ochiq"
                subtitle="Hisobingizga boshqa qurilmadan kirilgan. Davom etsangiz, u qurilmadan chiqib ketiladi.">
                <Notice>{message}</Notice>
                <form onSubmit={(e) => handleLogin(e, true)}>
                    <Submit busy={isLoading}>Davom etish</Submit>
                    <button type="button" className="auth-link" onClick={() => { setConfirm(false); setPassword(''); setMessage(''); }}>Bekor qilish</button>
                </form>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout icon={step ? ShieldCheck : GraduationCap} title={step ? 'Kodni kiriting' : 'Tizimga kirish'}
            subtitle={step ? `6 xonali kod ${email} manziliga yuborildi. U 5 daqiqa amal qiladi.` : 'SmartEdu hisobingizga kiring'}>
            <Notice ok={isSuccess}>{message}</Notice>
            <form onSubmit={handleLogin}>
                {!step ? (
                    <>
                        <Field key="email" label="Email" icon={Mail} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
                        <Field key="password" label="Parol" icon={Lock} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </>
                ) : (
                    <>
                        <Field key="code" label="Tasdiqlash kodi" icon={KeyRound} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus />
                        {step.can_remember && <label className="auth-check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Bu qurilmani 30 kun eslab qol</label>}
                    </>
                )}
                <Submit busy={isLoading}>{step ? 'Tasdiqlash' : 'Kirish'}</Submit>
                {step ? (
                    <div className="auth-row">
                        <button type="button" className="auth-link" onClick={back}>Orqaga</button>
                        {password && <button type="button" className="auth-link" disabled={isLoading} onClick={resend}>Kodni qayta yuborish</button>}
                    </div>
                ) : <Link to="/forgot" className="auth-link">Parolni unutdingizmi?</Link>}
            </form>
        </AuthLayout>
    );
}

export default Login;
