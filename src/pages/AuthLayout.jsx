import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import './auth.css';

export function AuthLayout({ icon: Icon, title, subtitle, back = '/', backText = 'Asosiyga qaytish', children }) {
    return (
        <main className="auth">
            <div className="auth-card">
                <Link to={back} className="auth-back"><ArrowLeft size={14} /> {backText}</Link>
                <header>
                    <span className="auth-icon"><Icon size={28} /></span>
                    <h1>{title}</h1>
                    {subtitle && <p>{subtitle}</p>}
                </header>
                {children}
            </div>
        </main>
    );
}

export function Field({ label, icon: Icon, type = 'text', ...props }) {
    const [show, setShow] = useState(false);
    const secret = type === 'password';
    return (
        <label className="auth-field">
            <span>{label}</span>
            <div>
                <Icon size={18} />
                <input type={secret && show ? 'text' : type} required {...props} />
                {secret && (
                    <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Parolni yashirish' : "Parolni ko'rsatish"}>
                        {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>
        </label>
    );
}

export const Submit = ({ busy, children }) => (
    <button className="auth-submit" disabled={busy}>
        {busy && <Loader2 size={17} className="auth-spin" />}{busy ? 'Kuting...' : children}
    </button>
);

export const Notice = ({ ok, children }) => children
    ? <div className={`auth-notice ${ok ? 'ok' : 'bad'}`} role="status">{children}</div>
    : null;
