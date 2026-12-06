'use client';

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
    const [theme, setTheme] = useState('light');

    useEffect(() => {
        setTheme(localStorage.getItem('zen.theme') || 'light');
    }, []);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('zen.theme', theme);
    }, [theme]);

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            title="Переключить тему"
        >
            {theme === 'light' ? '🌙' : '☀️'}
        </button>
    );
}