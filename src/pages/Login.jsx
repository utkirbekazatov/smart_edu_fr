import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';
import { GraduationCap, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { AuthLayout, Field, Notice, Submit } from './AuthLayout';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [code, setCode] = useState('');
    const [remember, setRemember] = useState(false);
    const [step, setStep] = useState(null);
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Uxlab yotgan serverni oldindan uyg'otish
    useEffect(() => { api.get('ping').catch(() => {}); }, []);

    const deviceKey = `device:${email.trim().toLowerCase()}`;

    const finish = (data) => {
        const role = data.kind === 'student' ? 'student' : 'admin';
        if (data.device_token) localStorage.setItem(deviceKey, data.device_token);
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', role);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.removeItem('me_cache');
        window.location.replace(role === 'student' ? '/student/profile' : '/admin/dashboard');
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (isLoading) return;
        setIsLoading(true);
        setIsSuccess(false);
        setMessage('');
        try {
            const { data } = step
                ? await api.post('login/verify', { challenge: step.challenge, code, remember })
                : await api.post('login', { email, password, device_token: localStorage.getItem(deviceKey) });
            if (data.two_factor) {
                setStep(data);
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
            const { data } = await api.post('login', { email, password });
            setStep(data);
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
                        <button type="button" className="auth-link" onClick={() => { setStep(null); setMessage(''); }}>Orqaga</button>
                        <button type="button" className="auth-link" disabled={isLoading} onClick={resend}>Kodni qayta yuborish</button>
                    </div>
                ) : <Link to="/forgot" className="auth-link">Parolni unutdingizmi?</Link>}
            </form>
        </AuthLayout>
    );
}

export default Login;
