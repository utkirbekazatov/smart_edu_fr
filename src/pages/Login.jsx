import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errorText } from '../api';
import { GraduationCap, ArrowLeft, Loader2 } from 'lucide-react';

function Login() {
    const navigate = useNavigate();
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
        const manager = data.memberships.some((m) => m.role === 'owner' || m.role === 'admin');
        if (data.device_token) localStorage.setItem(deviceKey, data.device_token);
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', manager ? 'admin' : 'member');
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.removeItem('me_cache');
        window.location.replace(manager ? '/admin/dashboard' : '/app');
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
                setMessage(`${email} manziliga kod yuborildi`);
            } else finish(data);
        } catch (error) {
            setMessage(errorText(error));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#050B14', color: '#FFFFFF', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <style>{`
                .role-btn { flex: 1; padding: 12px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.03); color: #A3AED0; transition: all 0.3s; }
                .role-btn.active { background: #0076B6; color: #fff; border-color: #00B4D8; box-shadow: 0 0 15px rgba(0,118,182,0.4); }
                .input-field { width: 100%; background: #050B14; border: 1px solid rgba(255,255,255,0.1); color: white; padding: 14px 16px 14px 45px; border-radius: 8px; outline: none; box-sizing: border-box; }
                .input-field:focus { border-color: #00B4D8; }
            `}</style>

            <div style={{ background: '#09101E', padding: '40px', borderRadius: '16px', width: '100%', maxWidth: '420px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div onClick={() => navigate('/')} style={{ cursor: 'pointer', color: '#8B95A5', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px' }}>
                    <ArrowLeft size={14} /> Asosiyga qaytish
                </div>

                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ background: 'rgba(0,180,216,0.1)', display: 'inline-block', padding: '10px', borderRadius: '12px', color: '#00B4D8', marginBottom: '15px' }}>
                        <GraduationCap size={30} />
                    </div>
                    <h2 style={{ fontSize: '24px', margin: 0 }}>Tizimga kirish</h2>
                </div>

                {message && (
                    <div style={{ padding: '10px', marginBottom: '20px', borderRadius: '8px', fontSize: '13px', textAlign: 'center', background: isSuccess ? 'rgba(40, 167, 69, 0.2)' : 'rgba(220, 53, 69, 0.2)', color: isSuccess ? '#28a745' : '#dc3545' }}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {!step ? (
                        <>
                            <input className="input-field" style={{ paddingLeft: 16 }} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            <input className="input-field" style={{ paddingLeft: 16 }} type="password" placeholder="Parol" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </>
                    ) : (
                        <>
                            <input className="input-field" style={{ paddingLeft: 16 }} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6 xonali kod" value={code} onChange={(e) => setCode(e.target.value)} required autoFocus />
                            {step.can_remember && <label style={{ fontSize: 13, color: '#8B95A5' }}><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Bu qurilmani 30 kun eslab qol</label>}
                        </>
                    )}
                    <button className="role-btn active" disabled={isLoading}>
                        {isLoading && <Loader2 size={16} />} {isLoading ? 'Kuting...' : step ? 'Tasdiqlash' : 'Kirish'}
                    </button>
                    {step
                        ? <button type="button" className="role-btn" style={{ background: 'transparent', color: '#8B95A5' }} onClick={() => { setStep(null); setMessage(''); }}>Orqaga</button>
                        : <Link to="/forgot" style={{ color: '#00B4D8', fontSize: 13, textAlign: 'center' }}>Parolni unutdingizmi?</Link>}
                </form>
            </div>
        </div>
    );
}

export default Login;
