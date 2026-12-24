import { useState } from 'react';
import api from '../api';
import useApi from './useApi';
import Members from './Members';
import Groups from './Groups';
import Catalog from './Catalog';
import MyGroups from './MyGroups';
import './form.css';

const TABS = { members: "A'zolar", groups: 'Guruhlar', courses: 'Kurslar', rooms: 'Filial va xonalar' };

const logout = async () => {
    await api.post('logout').catch(() => {});
    localStorage.removeItem('token');
    window.location.assign('/login');
};

function Rooms({ base }) {
    const { data: branches, run } = useApi(`${base}/branches`);
    const [showBranches, setShowBranches] = useState(true);
    const toggle = () => { run(async () => {}); setShowBranches(!showBranches); };

    return (
        <>
            <button onClick={toggle}>{showBranches ? "Xonalarga o'tish" : "Filiallarga o'tish"}</button>
            <h3>{showBranches ? 'Filiallar' : 'Xonalar'}</h3>
            {showBranches ? (
                <Catalog key="b" base={base} type="branches" fields={[{ key: 'name', label: 'Filial nomi', required: true }, { key: 'address', label: 'Manzil' }]} />
            ) : (
                <Catalog key="r" base={base} type="rooms" fields={[
                    { key: 'name', label: 'Xona nomi', required: true },
                    { key: 'branch_id', label: 'Filial', required: true, options: branches },
                    { key: 'capacity', label: "Sig'imi", type: 'number' },
                ]} />
            )}
        </>
    );
}

function Dashboard() {
    const { data: me, message } = useApi('me', null);
    const [tab, setTab] = useState('members');

    if (!me) return <p className="box">{message || 'Yuklanmoqda...'}</p>;

    // Hozircha birinchi boshqariladigan markaz ko'rsatiladi
    const mine = me.memberships.find((m) => ['owner', 'admin'].includes(m.role));
    const base = mine && `centers/${mine.center_id}`;

    return (
        <div className="box wide">
            <h2>{(mine || me.memberships[0])?.center.name}</h2>
            <p>{me.user.name} ({me.user.email})</p>
            <button onClick={logout}>Chiqish</button>
            {!mine ? <MyGroups /> : (
                <>
                    <nav className="row">
                        {Object.entries(TABS).map(([k, label]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>{label}</button>)}
                    </nav>
                    {tab === 'members' && <Members base={base} role={mine.role} />}
                    {tab === 'groups' && <Groups base={base} />}
                    {tab === 'courses' && <Catalog key="c" base={base} type="courses" fields={[
                        { key: 'name', label: 'Kurs nomi', required: true },
                        { key: 'price', label: "Oylik narx (so'm)", type: 'number', required: true },
                        { key: 'description', label: 'Tavsif' },
                    ]} />}
                    {tab === 'rooms' && <Rooms base={base} />}
                </>
            )}
        </div>
    );
}

export default Dashboard;
