'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLinks() {
    const path = usePathname();
    return (
        <nav className="nav">
            <Link href="/" aria-current={path === '/' ? 'page' : undefined}>
                Операции
            </Link>
            <Link href="/add" aria-current={path === '/add' ? 'page' : undefined}>
                Добавить
            </Link>
        </nav>
    );
}