import { useCallback, useEffect, useState } from 'react';
import api, { errorText } from '../api';

// Ma'lumotni yuklash va o'zgartirishdan keyin qayta yuklash
export default function useApi(url, initial = []) {
    const [data, setData] = useState(initial);
    const [message, setMessage] = useState('');
    const [version, setVersion] = useState(0);

    useEffect(() => {
        if (!url) return;
        let alive = true;
        api.get(url)
            .then((r) => alive && setData(r.data))
            .catch((e) => alive && setMessage(errorText(e)));
        return () => { alive = false; };
    }, [url, version]);

    const run = useCallback(async (action) => {
        setMessage('');
        try {
            await action();
            setVersion((v) => v + 1);
            return true;
        } catch (e) {
            setMessage(errorText(e));
            return false;
        }
    }, []);

    return { data, message, run };
}
