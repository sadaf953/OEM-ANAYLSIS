import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

// GitHub reads GeM at these IST times (.github/workflows/read-gem.yml); GitHub may start a few minutes late.
const READ_HOURS = [7, 10, 13, 16, 19, 22];
const fmt = (d) => d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

function nextRead(now = new Date()) {
    const ist = new Date(now.getTime() + 5.5 * 3600e3); // IST clock in UTC fields
    for (let add = 0; add < 2; add++) {
        for (const h of READ_HOURS) {
            const t = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + add, h) - 5.5 * 3600e3;
            if (t > now.getTime()) return new Date(t);
        }
    }
    return null;
}

/** Looks for a newer GeM read than the one on screen; reloads if there is one. */
export default function Refresh({ readAt }) {
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState(false);
    const check = async () => {
        setBusy(true); setMsg('');
        try {
            const r = await fetch(`${import.meta.env.BASE_URL}latest.json?t=${Date.now()}`, { cache: 'no-store' });
            const latest = r.ok ? await r.json() : null;
            if (latest?.readAt && new Date(latest.readAt) > new Date(readAt)) { location.reload(); return; }
            const next = nextRead();
            setMsg(`This is the latest read.${next ? ` Next read about ${fmt(next)}.` : ''}`);
        } catch {
            setMsg('Could not check. Is the internet on?');
        }
        setBusy(false);
    };
    return (
        <div className="flex flex-wrap items-center justify-end gap-2">
            {msg && <span className="text-xs text-stone-500">{msg}</span>}
            <button type="button" onClick={check} disabled={busy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-50 cursor-pointer">
                <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} /> Check for new data
            </button>
        </div>
    );
}
