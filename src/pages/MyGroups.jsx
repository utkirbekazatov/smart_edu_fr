import useApi from './useApi';
import { DAYS } from './days';

function MyGroups() {
    const { data: groups, message } = useApi('my/groups', null);

    if (!groups) return <p>{message || 'Yuklanmoqda...'}</p>;
    if (!groups.length) return <p>Siz hali guruhga qo'shilmagansiz.</p>;

    return groups.map((g) => (
        <section key={g.id}>
            <h3>{g.name}</h3>
            <p>{g.course}{g.teacher && ` · ${g.teacher}`}</p>
            {g.slots.map((s) => (
                <div key={`${s.weekday}-${s.starts_at}`}>{DAYS[s.weekday - 1]} {s.starts_at}–{s.ends_at}{s.room && `, ${s.room}`}</div>
            ))}
            {g.students && <p>O'quvchilar ({g.students.length}): {g.students.join(', ')}</p>}
        </section>
    ));
}

export default MyGroups;
