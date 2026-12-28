import { useState } from 'react';
import { parseDays } from './panelKit';
import './picker.css';

const HHMM = (t) => String(t || '').slice(0, 5);
const minutes = (t) => Number(HHMM(t).slice(0, 2)) * 60 + Number(HHMM(t).slice(3));
export const when = (g) => [g.days, HHMM(g.start_time)].filter(Boolean).join(' ') || "jadval yo'q";

// Ikki dars bir kunda 90 daqiqa ichida boshlansa to'qnashadi (aniq tekshiruv serverda)
export function overlaps(a, b) {
    if (!a.start_time || !b.start_time) return false;
    const days = parseDays(a.days || '');
    return parseDays(b.days || '').some((d) => days.includes(d)) && Math.abs(minutes(a.start_time) - minutes(b.start_time)) < 90;
}

export default function GroupPicker({ role, personId, groups, value, onChange, onCreate }) {
    const [q, setQ] = useState('');
    const teacher = role === 'teacher';
    const chosen = groups.filter((g) => value.includes(g.id));
    const shown = groups.filter((g) => `${g.name} ${g.course?.name || ''} ${g.teacher?.name || ''}`.toLowerCase().includes(q.toLowerCase()));

    return (
        <div className="gpick">
            <div className="gpick-head"><span>Guruhlar (ixtiyoriy)</span><em>{value.length ? `${value.length} ta tanlandi` : 'tanlanmagan'}</em></div>
            {!groups.length ? (
                <p>Hali guruh yo'q. {onCreate ? <button type="button" onClick={onCreate}>Guruh ochish</button> : 'Avval "Guruhlar" bo\'limida guruh oching.'}</p>
            ) : (
                <>
                    {groups.length > 6 && <input type="search" placeholder="Guruh yoki kurs qidirish..." value={q} onChange={(e) => setQ(e.target.value)} />}
                    <ul>
                        {shown.map((g) => {
                            const on = value.includes(g.id);
                            const other = teacher && g.teacher && g.teacher.id !== personId;
                            const clash = teacher && chosen.some((x) => x.id !== g.id && overlaps(x, g));
                            return (
                                <li key={g.id} className={on ? 'on' : ''}>
                                    <label>
                                        <input type="checkbox" checked={on} onChange={() => onChange(on ? value.filter((i) => i !== g.id) : [...value, g.id])} />
                                        <span>
                                            <b>{g.name}{g.course?.name && <i> · {g.course.name}</i>}</b>
                                            <small>{when(g)} · {teacher ? (g.teacher ? `o'qituvchi: ${g.teacher.name}` : "o'qituvchisiz") : `${g.teacher?.name || "o'qituvchisiz"} · ${(g.students || []).length} o'quvchi`}</small>
                                            {other && on && <small className="warn">{g.teacher.name} o'rniga o'tadi</small>}
                                            {clash && <small className="bad">Vaqti tanlangan guruh bilan to'qnashadi</small>}
                                        </span>
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </div>
    );
}

// Guruh ochishda tanlangan o'qituvchi bandmi yoki yo'qmi
export function TeacherLoad({ groups, teacherId, editId, days, startTime }) {
    if (!teacherId) return null;
    const mine = groups.filter((g) => String(g.teacher?.id) === String(teacherId) && g.id !== editId);
    if (!mine.length) return <div className="gpick"><p className="ok">Bu o'qituvchida hali guruh yo'q.</p></div>;
    const draft = { days, start_time: startTime };
    return (
        <div className="gpick">
            <div className="gpick-head"><span>O'qituvchining guruhlari</span><em>{mine.length} ta</em></div>
            <ul>{mine.map((g) => (
                <li key={g.id} className={overlaps(g, draft) ? 'clash' : ''}>
                    <span><b>{g.name}</b><small>{when(g)}</small>{overlaps(g, draft) && <small className="bad">Siz kiritgan vaqt bilan to'qnashadi</small>}</span>
                </li>
            ))}</ul>
        </div>
    );
}
