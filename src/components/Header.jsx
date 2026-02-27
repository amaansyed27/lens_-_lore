import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import Polo from './Polo';

export default function Header() {
    const location = useLocation();
    const isHome = location.pathname === '/';
    const isTrip = location.pathname.startsWith('/trip/');

    return (
        <header className="bg-paper border-b-2 border-ink px-4 py-2 flex items-center justify-between flex-shrink-0 z-50">
            <Link to="/" className="flex items-center gap-2 group">
                <Polo size={28} />
                <h1 className="text-xl font-black tracking-tight leading-none">
                    Lens <span className="text-accent-orange">&</span> Lore
                </h1>
            </Link>

            <nav className="flex items-center gap-2">
                {isTrip && (
                    <Link to="/" className="flex items-center gap-1.5 px-3 py-1.5 border-2 border-ink bg-paper text-xs font-bold hover:bg-accent-yellow/10 transition-colors">
                        <ArrowLeft size={13} />
                        <span className="hidden sm:inline">Home</span>
                    </Link>
                )}
                <div className="flex items-center gap-1 px-2.5 py-1.5 border-2 border-ink bg-accent-mint text-xs font-bold">
                    <Compass size={13} className="animate-spin" style={{ animationDuration: '8s' }} />
                    <span className="hidden sm:inline">EXPLORE</span>
                </div>
            </nav>
        </header>
    );
}
