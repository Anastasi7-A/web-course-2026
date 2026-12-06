'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export function useMessage() {
    const [message, setMessage] = useState(null);
    const timer = useRef(null);

    const notify = useCallback((text, isError = false) => {
        setMessage({ text, isError });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(null), 4000);
    }, []);

    useEffect(() => () => clearTimeout(timer.current), []);
    return [message, notify];
}

export function Toast({ message }) {
    if (!message) return null;
    return (
        <div className={`toast ${message.isError ? 'error' : 'success'}`} role="status">
            {message.text}
        </div>
    );
}