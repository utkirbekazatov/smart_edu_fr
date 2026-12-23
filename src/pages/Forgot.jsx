import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../api';
import './form.css';

function Forgot() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
            const { data } = await api.post('password/forgot', { email });
            setMessage(data.message);
        } catch (err) {
            setMessage(errorText(err));
        } finally {
            setBusy(false);
        }
    };

    return (
        <form className="box" onSubmit={submit}>
            <h2>Parolni tiklash</h2>
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            {message && <p role="status">{message}</p>}
            <button disabled={busy}>{busy ? 'Yuborilmoqda...' : 'Havola yuborish'}</button>
            <Link to="/login">Kirish sahifasi</Link>
        </form>
    );
}

export default Forgot;
