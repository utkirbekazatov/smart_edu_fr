import { X } from 'lucide-react';
import './bulk.css';

// Jadval qatorlarini belgilash: sarlavha va qator katakchalari
export function selection(list, keyOf, ids, setIds) {
    const chosen = list.filter((x) => ids.includes(keyOf(x))); // filtrda ko'rinmaydiganlarga tegilmaydi
    const all = list.length > 0 && chosen.length === list.length;
    return {
        chosen,
        head: <th className="pick"><input type="checkbox" aria-label="Hammasini belgilash" checked={all} ref={(el) => { if (el) el.indeterminate = !all && chosen.length > 0; }}
            onChange={() => setIds(all ? [] : list.map(keyOf))} /></th>,
        cell: (x) => (
            <td className="pick" onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" aria-label={`${x.name} ni belgilash`} checked={ids.includes(keyOf(x))}
                    onChange={() => setIds(ids.includes(keyOf(x)) ? ids.filter((i) => i !== keyOf(x)) : [...ids, keyOf(x)])} />
            </td>
        ),
    };
}

export function BulkBar({ count, onClear, children }) {
    if (!count) return null;
    return (
        <div className="bulk-bar" role="toolbar">
            <b>{count} ta belgilandi</b>
            {children}
            <button className="icon-btn" title="Bekor qilish" aria-label="Belgilashni bekor qilish" onClick={onClear}><X size={16} /></button>
        </div>
    );
}
