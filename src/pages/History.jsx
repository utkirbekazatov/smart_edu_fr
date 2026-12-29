import { useState } from 'react';
import api from '../api';
import useApi from './useApi';
import './form.css';

const KINDS = { student: "O'quvchi", teacher: "O'qituvchi", admin: 'Xodim', owner: 'Owner', group: 'Guruh', course: 'Kurs' };
const SUBJECTS = { membership: "A'zo", group: 'Guruh', course: 'Kurs', role: 'Rol' };
const ACTIONS = { created: "qo'shdi", updated: "o'zgartirdi", archived: 'arxivladi', restored: 'tikladi', deleted: "o'chirdi" };
const FIELDS = { name: 'nomi', price: 'narxi', course_id: 'kursi', teacher_id: "o'qituvchisi", role: 'roli', role_id: 'roli', permissions: 'ruxsatlari', description: 'tavsifi' };
const when = (iso) => new Date(iso).toLocaleString('uz-UZ', { dateStyle: 'short', timeStyle: 'short' });
const changed = (d) => Object.keys(d || {}).map((k) => (k === 'price' ? `narxi: ${d[k]}` : FIELDS[k] || k)).join(', ');

function Archive({ onRestored }) {
    const { data, message, run } = useApi('admin/archive');
    const restore = async (x) => {
        if (await run(() => api.post(`admin/archive/${x.type}/${x.id}/restore`))) onRestored?.();
    };

    return (<>
        {message && <p className="hint bad">{message}</p>}
        {data.length === 0 && <p className="hint">Arxiv bo'sh.</p>}
        <table><tbody>
            {data.map((x) => (
                <tr key={`${x.type}${x.id}`}>
                    <td>{KINDS[x.kind]}</td>
                    <td><b>{x.name}</b>{x.detail && <div className="hint">{x.detail}</div>}</td>
                    <td>{when(x.archived_at)}</td>
                    <td><button type="button" className="btn ghost sm" onClick={() => restore(x)}>Tiklash</button></td>
                </tr>
            ))}
        </tbody></table>
    </>);
}

function Log() {
    const { data, message } = useApi('admin/audit');

    return (<>
        {message && <p className="hint bad">{message}</p>}
        {data.length === 0 && <p className="hint">Hozircha amallar yo'q.</p>}
        <table><tbody>
            {data.map((x) => (
                <tr key={x.id}>
                    <td>{when(x.created_at)}</td>
                    <td>{x.user_name}</td>
                    <td>{SUBJECTS[x.subject_type]} <b>{x.subject_name}</b>ni {ACTIONS[x.action]}{x.details && <div className="hint">{changed(x.details)}</div>}</td>
                </tr>
            ))}
        </tbody></table>
    </>);
}

export default function History({ onRestored }) {
    const [tab, setTab] = useState('archive');

    return (
        <div className="embed">
            <div className="row">
                {[['archive', 'Arxiv'], ['log', 'Amallar tarixi']].map(([k, label]) => <button key={k} type="button" className={`btn ${tab === k ? 'primary' : 'ghost'}`} onClick={() => setTab(k)}>{label}</button>)}
            </div>
            <div style={{ overflowX: 'auto' }}>{tab === 'archive' ? <Archive onRestored={onRestored} /> : <Log />}</div>
        </div>
    );
}
