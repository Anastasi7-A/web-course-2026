import Link from 'next/link';
import { Unbounded, Manrope } from 'next/font/google';
import NavLinks from '@/components/NavLinks';
import ThemeToggle from '@/components/ThemeToggle';
import './globals.css';

const display = Unbounded({ subsets: ['cyrillic', 'latin'], variable: '--font-display' });
const body = Manrope({ subsets: ['cyrillic', 'latin'], variable: '--font-body' });

export const metadata = {
    title: 'Zen-Money',
    description: 'Учёт личных финансов: Next.js App Router + SQLite',
};

export default function RootLayout({ children }) {
    return (
        <html lang="ru" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
        <body className={`${display.variable} ${body.variable}`}>
        <header className="site-header">
            <Link href="/" className="brand">
                Zen<span>·</span>Money
            </Link>
            <NavLinks />
            <ThemeToggle />
        </header>
        <main>{children}</main>
        <footer className="site-footer">
            Zen-Money · Next.js App Router · better-sqlite3 · API routes вместо Express
        </footer>
        </body>
        </html>
    );
}