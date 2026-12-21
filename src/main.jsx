import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Dashboard from './Dashboard';
import Refresh from './Refresh';
import { READ_AT } from './gemData';
import './index.css';

const readAt = new Date(READ_AT).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <div className="max-w-6xl mx-auto px-4 py-5 space-y-4">
            <header className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h1 className="font-heading text-xl font-bold text-stone-900">GeM tenders</h1>
                    <p className="text-xs text-stone-500">GeM data read {readAt} IST</p>
                </div>
                <Refresh readAt={READ_AT} />
            </header>
            <Dashboard />
        </div>
    </StrictMode>,
);
