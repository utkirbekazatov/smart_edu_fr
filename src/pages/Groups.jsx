import { useState } from 'react';
import api from '../api';
import useApi from './useApi';
import { DAYS } from './days';

const EMPTY = { name: '', course_id: '', teacher_id: '' };

function GroupForm({ initial, courses, teachers, label, onSubmit }) {
    const [form, setForm] = useState(initial);
    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    return (
        <form className="row" onSubmit={async (e) => { e.preventDefault(); if (await onSubmit({ ...form, teacher_id: form.teacher_id || null }) && !initial.name) setForm(EMPTY); }}>
            <input placeholder="Guruh nomi" value={form.name} onChange={set('name')} required />
            <select value={form.course_id} onChange={set('course_id')} required>
                <option value="">Kurs</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={form.teacher_id ?? ''} onChange={set('teacher_id')}>
                <option value="">O'qituvchi</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <button>{label}</button>
        </form>
    );
}

function GroupDetail({ base, id, courses, options, onBack }) {
    const url = `${base}/groups/${id}`;
    const { data: group, message, run } = useApi(url, null);
    const { data: rooms } = useApi(`${base}/rooms`);
    const [student, setStudent] = useState({ student_id: '', price: '' });
    const [slot, setSlot] = useState({ weekday: 1, starts_at: '', ends_at: '', room_id: '' });

    if (!group) return <p>{message || 'Yuklanmoqda...'}</p>;

    const taken = new Set(group.enrollments.map((e) => e.student_id));

    return (
        <>
            <button onClick={onBack}>Guruhlarga qaytish</button>
            {message && <p role="alert">{message}</p>}
            <GroupForm initial={{ name: group.name, course_id: group.course_id, teacher_id: group.teacher_id ?? '' }}
                courses={courses} teachers={options.teachers} label="Saqlash" onSubmit={(f) => run(() => api.put(url, f))} />

            <h3>Dars jadvali</h3>
            <form className="row" onSubmit={(e) => { e.preventDefault(); run(() => api.post(`${url}/slots`, { ...slot, room_id: slot.room_id || null })); }}>
                <select value={slot.weekday} onChange={(e) => setSlot({ ...slot, weekday: e.target.value })}>
                    {DAYS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}
                </select>
                <input type="time" aria-label="Boshlanish" value={slot.starts_at} onChange={(e) => setSlot({ ...slot, starts_at: e.target.value })} required />
                <input type="time" aria-label="Tugash" value={slot.ends_at} onChange={(e) => setSlot({ ...slot, ends_at: e.target.value })} required />
                <select value={slot.room_id} onChange={(e) => setSlot({ ...slot, room_id: e.target.value })}>
                    <option value="">Xona</option>
                    {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                <button>Qo'shish</button>
            </form>
            <table><tbody>
                {group.slots.map((s) => (
                    <tr key={s.id}>
                        <td>{DAYS[s.weekday - 1]}</td>
                        <td>{s.starts_at}–{s.ends_at}</td>
                        <td>{s.room?.name}</td>
                        <td><button onClick={() => run(() => api.delete(`${url}/slots/${s.id}`))}>O'chirish</button></td>
                    </tr>
                ))}
            </tbody></table>

            <h3>O'quvchilar ({group.enrollments.length})</h3>
            <form className="row" onSubmit={async (e) => {
                e.preventDefault();
                if (await run(() => api.post(`${url}/students`, { ...student, price: student.price || null }))) setStudent({ student_id: '', price: '' });
            }}>
                <select value={student.student_id} onChange={(e) => setStudent({ ...student, student_id: e.target.value })} required>
                    <option value="">O'quvchi</option>
                    {options.students.filter((s) => !taken.has(s.id)).map((s) => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                </select>
                <input type="number" min="0" placeholder="Shaxsiy narx (ixtiyoriy)" value={student.price} onChange={(e) => setStudent({ ...student, price: e.target.value })} />
                <button>Qo'shish</button>
            </form>
            <table><tbody>
                {group.enrollments.map((e) => (
                    <tr key={e.id}>
                        <td>{e.student.user.name}<br /><small>{e.student.user.email}</small></td>
                        <td>{e.price != null && `${e.price} so'm`}</td>
                        <td><button onClick={() => window.confirm('Guruhdan chiqarilsinmi?') && run(() => api.delete(`${url}/students/${e.id}`))}>Chiqarish</button></td>
                    </tr>
                ))}
            </tbody></table>
        </>
    );
}

function Groups({ base }) {
    const { data: groups, message, run } = useApi(`${base}/groups`);
    const { data: courses } = useApi(`${base}/courses`);
    const { data: options } = useApi(`${base}/options`, { teachers: [], students: [] });
    const [open, setOpen] = useState(null);

    if (open) {
        // Qaytganda ro'yxat yangilanadi
        return <GroupDetail base={base} id={open} courses={courses} options={options} onBack={() => { run(async () => {}); setOpen(null); }} />;
    }

    return (
        <>
            <GroupForm initial={EMPTY} courses={courses} teachers={options.teachers} label="Guruh ochish" onSubmit={(f) => run(() => api.post(`${base}/groups`, f))} />
            {!courses.length && <p>Avval "Kurslar" bo'limida kurs qo'shing.</p>}
            {message && <p role="alert">{message}</p>}
            <table><tbody>
                {groups.map((g) => (
                    <tr key={g.id}>
                        <td>{g.name}<br /><small>{g.course.name} · {g.teacher?.user.name || "O'qituvchisiz"} · {g.students_count} o'quvchi</small></td>
                        <td><button onClick={() => setOpen(g.id)}>Ochish</button></td>
                        <td><button onClick={() => window.confirm(`${g.name} o'chirilsinmi?`) && run(() => api.delete(`${base}/groups/${g.id}`))}>O'chirish</button></td>
                    </tr>
                ))}
            </tbody></table>
        </>
    );
}

export default Groups;
