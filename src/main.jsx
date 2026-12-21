import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Dashboard from './Dashboard';
import { READ_AT } from './gemData';
import './index.css';

const readAt = new Date(READ_AT).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <div className="max-w-6xl mx-auto px-4 py-5 space-y-4">
            <header className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-heading text-xl font-bold text-stone-900">GeM tenders</h1>
                <span className="text-xs text-stone-500">Mockup · GeM data read {readAt} IST</span>
            </header>
            <Dashboard />
        </div>
    </StrictMode>,
);
