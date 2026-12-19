import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lock, Loader2, CheckCircle2, AlertCircle, GraduationCap } from 'lucide-react';

const API = 'https://smart-edu-backend-vdcl.onrender.com/api';

export default function InviteAccept() {
    const { kind, token } = useParams();
    const navigate = useNavigate();
    const [info, setInfo] = useState(null);
    const [state, setState] = useState('loading'); // loading | ready | invalid | done
    const [pw, setPw] = useState('');
    const [pw2, setPw2] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let alive = true;
        fetch(`${API}/invite/${kind}/${token}`, { headers: { Accept: 'application/json' } })
            .then(async r => { if (!r.ok) throw new Error(); const d = await r.json(); if (alive) { setInfo(d); setState('ready'); } })
            .catch(() => { if (alive) setState('invalid'); });
        return () => { alive = false; };
    }, [kind, token]);

    const submit = async (e) => {
        e.preventDefault();
        setErr('');
        if (pw.length < 6) { setErr("Parol kamida 6 ta belgi bo'lsin"); return; }
        if (pw !== pw2) { setErr('Parollar bir xil emas'); return; }
        setBusy(true);
        try {
            const r = await fetch(`${API}/invite/${kind}/${token}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ password: pw, password_confirmation: pw2 }),
            });
            if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.message || 'Xatolik'); }
            setState('done');
            setTimeout(() => navigate('/login'), 1800);
        } catch (e2) { setErr(e2.message || 'Xatolik yuz berdi'); }
        setBusy(false);
    };

    const box = { background: '#09101E', padding: 40, borderRadius: 16, width: '100%', maxWidth: 420, border: '1px solid rgba(255,255,255,0.05)', color: '#fff', textAlign: 'center' };
    const input = { width: '100%', background: '#050B14', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '14px 16px 14px 45px', borderRadius: 8, outline: 'none', boxSizing: 'border-box', fontSize: 15 };

    return (
        <div style={{ minHeight: '100vh', background: '#050B14', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div style={box}>
                {state === 'loading' && <Loader2 className="spin" style={{ animation: 'sp 1s linear infinite' }} />}
                {state === 'invalid' && (<>
                    <AlertCircle size={40} color="#f87171" />
                    <h2 style={{ margin: '14px 0 6px', color: '#fff' }}>Havola yaroqsiz</h2>
                    <p style={{ color: '#8B95A5', margin: 0 }}>Havolaning muddati tugagan yoki u avval ishlatilgan. Yangi taklif so'rang.</p>
                </>)}
                {state === 'done' && (<>
                    <CheckCircle2 size={40} color="#34d399" />
                    <h2 style={{ margin: '14px 0 6px', color: '#fff' }}>Parol o'rnatildi</h2>
                    <p style={{ color: '#8B95A5', margin: 0 }}>Kirish sahifasiga o'tkazilmoqdasiz...</p>
                </>)}
                {state === 'ready' && info && (
                    <form onSubmit={submit} style={{ textAlign: 'left' }}>
                        <div style={{ textAlign: 'center', marginBottom: 22 }}>
                            {info.logo ? <img src={info.logo} alt="" style={{ width: 72, height: 72, objectFit: 'contain', marginBottom: 10 }} /> : <div style={{ background: 'rgba(0,180,216,0.1)', display: 'inline-block', padding: 10, borderRadius: 12, color: '#00B4D8', marginBottom: 10 }}><GraduationCap size={30} /></div>}
                            <div style={{ fontWeight: 700 }}>{info.company}</div>
                            <h2 style={{ margin: '14px 0 4px', color: '#fff' }}>Xush kelibsiz, {info.name}!</h2>
                            <p style={{ color: '#8B95A5', margin: 0, fontSize: 14 }}>Login: <b style={{ color: '#fff' }}>{info.username}</b><br />Kirish uchun o'z parolingizni o'rnating.</p>
                        </div>
                        <div style={{ position: 'relative', marginBottom: 12 }}>
                            <Lock size={18} style={{ position: 'absolute', left: 14, top: 15, color: '#8B95A5' }} />
                            <input style={input} type="password" placeholder="Yangi parol (kamida 6 belgi)" value={pw} onChange={e => setPw(e.target.value)} autoFocus />
                        </div>
                        <div style={{ position: 'relative', marginBottom: 12 }}>
                            <Lock size={18} style={{ position: 'absolute', left: 14, top: 15, color: '#8B95A5' }} />
                            <input style={input} type="password" placeholder="Parolni takrorlang" value={pw2} onChange={e => setPw2(e.target.value)} />
                        </div>
                        {err && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>{err}</div>}
                        <button disabled={busy} style={{ width: '100%', padding: 14, borderRadius: 8, border: 'none', background: '#0076B6', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>{busy ? 'Saqlanmoqda...' : "Parolni o'rnatish"}</button>
                    </form>
                )}
            </div>
            <style>{'@keyframes sp{to{transform:rotate(360deg)}}'}</style>
        </div>
    );
}
