import { useState } from 'react';
import useApi from './useApi';
import Catalog from './Catalog';
import Groups from './Groups';
import Members from './Members';
import './form.css';

const TABS = { branches: 'Filiallar', rooms: 'Xonalar', schedule: 'Dars jadvali', contacts: 'Kontaktlar' };

function Rooms({ base }) {
    const { data: branches } = useApi(`${base}/branches`);

    return <Catalog base={base} type="rooms" fields={[
        { key: 'name', label: 'Xona nomi', required: true },
        { key: 'branch_id', label: 'Filial', required: true, options: branches },
        { key: 'capacity', label: "Sig'imi", type: 'number' },
    ]} />;
}

function Structure({ base, role }) {
    const [tab, setTab] = useState('branches');

    return (
        <div className="embed">
            <div className="row">
                {Object.entries(TABS).map(([k, label]) => <button key={k} type="button" className={`btn ${tab === k ? 'primary' : 'ghost'}`} onClick={() => setTab(k)}>{label}</button>)}
            </div>
            {tab === 'branches' && <Catalog key="b" base={base} type="branches" fields={[{ key: 'name', label: 'Filial nomi', required: true }, { key: 'address', label: 'Manzil' }]} />}
            {tab === 'rooms' && <Rooms base={base} />}
            {tab === 'schedule' && <Groups base={base} />}
            {tab === 'contacts' && <Members base={base} role={role} />}
        </div>
    );
}

export default Structure;
