import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Mail, MailCheck } from 'lucide-react';
import api, { errorText } from '../api';
import { AuthLayout, Field, Notice, Submit } from './AuthLayout';

function Forgot() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [sent, setSent] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            const { data } = await api.post('password/forgot', { email });
            setSent(data.message);
        } catch (err) {
            setError(errorText(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <AuthLayout icon={sent ? MailCheck : KeyRound} title={sent ? 'Emailingizni tekshiring' : 'Parolni tiklash'}
            subtitle={sent || "Emailingizni yozing, parol o'rnatish havolasini yuboramiz."} back="/login" backText="Kirish sahifasi">
            {sent ? (
                <form>
                    <Notice ok>Xat kelmasa, "Spam" papkasini ham qarang.</Notice>
                    <Link to="/login" className="auth-submit">Kirish sahifasiga o'tish</Link>
                    <button type="button" className="auth-link" onClick={() => setSent('')}>Boshqa email kiritish</button>
                </form>
            ) : (
                <form onSubmit={submit}>
                    <Notice>{error}</Notice>
                    <Field label="Email" icon={Mail} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
                    <Submit busy={busy}>Havola yuborish</Submit>
                </form>
            )}
        </AuthLayout>
    );
}

export default Forgot;
