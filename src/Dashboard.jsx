// GeM tender dashboard (mockup): Overview, Open bids, Results, Sellers.
// Data: public GeM BidPlus pages read on 2026-12-19 (src/gemData.js). No officer names, emails or phones.
// Nothing saves yet: "Add to Tender Information" only changes what is shown.
import { useMemo, useState } from 'react';
import { Search, Check, Plus, ExternalLink } from 'lucide-react';
import { cardCls, Badge } from './ui';
import * as G from './gemData';
const { READ_AT: READ_AT_ISO, DISTRICTS, TOTALS, DEPTS, OPEN_ROWS, RESULT_ROWS } = G;
const RESULTS_READ_AT = new Date(G.RESULTS_READ_AT || READ_AT_ISO);

const READ_AT = new Date(READ_AT_ISO);
const fmtDate = (s) => new Date(s).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' });
const fmtTime = (s) => new Date(s).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const daysLeft = (end) => Math.floor((new Date(end) - READ_AT) / 86400000);
const shortCat = (c) => (c || '').split(/ - |,|;| \(| as per| Complying/i)[0].trim().slice(0, 48) || '-';
const rupee = (n) => (n == null || Number.isNaN(n) ? '-' : `₹${Math.round(n).toLocaleString('en-IN')}`);
const lakh = (n) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : `₹${(n / 1e5).toFixed(1)} L`);
const sel = 'px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white max-w-[14rem]';
const lc = (s) => (s || '').toLowerCase();
// Old rows: 'MM-DDTHH:MM' (2026); rows from scripts/read-gem.mjs: 'YYYY-MM-DDTHH:MM'. Both IST.
const ist = (t) => (t.length > 11 ? `${t}:00+05:30` : `2026-${t}${t.length > 5 ? ':00' : 'T23:59:00'}+05:30`);
const bidNo = (n) => (String(n).startsWith('GEM/') ? n : `GEM/2026/B/${n}`);

const OPEN = OPEN_ROWS.map(([n, id, c, q, s, e, d, dist]) => ({
    n: bidNo(n), id, c, q, s: ist(s), e: ist(e), d: DEPTS[d], dist: DISTRICTS[dist],
})).map(b => ({ ...b, cat: shortCat(b.c), left: daysLeft(b.e) })).filter(b => b.left >= 0);
const RESULTS = RESULT_ROWS.map(([n, c, q, e, d, fin, priced]) => ({
    n: `GEM/2026/B/${n}`, c, q, e: ist(e), d, cat: shortCat(c), full: G.RESULT_CATS?.[n] || c, priced: priced || fin.length,
    fin: fin.map(([seller, price, rank]) => ({ seller, price, rank })),
})).map(r => ({ ...r, l1: r.fin[0] }));

function topCounts(rows, key, n = 8) {
    const m = new Map();
    rows.forEach(r => m.set(r[key], (m.get(r[key]) || 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

function Stat({ label, value, note }) {
    return (
        <div className={`${cardCls} p-4 min-w-0`}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">{label}</p>
            <p className="mt-1 text-2xl font-bold text-stone-800">{value}</p>
            {note && <p className="text-xs text-stone-500 mt-0.5">{note}</p>}
        </div>
    );
}

function BarList({ title, rows, fmt = (v) => v, highlight }) {
    const max = Math.max(1, ...rows.map(r => r[1]));
    return (
        <div className={`${cardCls} p-4 min-w-0`}>
            <h3 className="font-bold text-stone-800 text-sm">{title}</h3>
            <div className="mt-3 space-y-2">
                {rows.map(([k, v]) => (
                    <div key={k} className="flex items-center gap-2 text-xs" title={`${k}: ${fmt(v)}`}>
                        <span className={`w-28 sm:w-44 shrink-0 truncate ${highlight?.(k) ? 'font-bold text-stone-800' : 'text-stone-600'}`}>{k}</span>
                        <div className="flex-1 bg-stone-100 rounded h-3 overflow-hidden">
                            <div className={`h-3 rounded ${highlight?.(k) ? 'bg-amber-700' : 'bg-amber-500'}`} style={{ width: `${(v / max) * 100}%` }} />
                        </div>
                        <span className="w-10 text-right font-semibold text-stone-700 whitespace-nowrap">{fmt(v)}</span>
                    </div>
                ))}
                {!rows.length && <p className="text-xs text-stone-400">Nothing for this filter</p>}
            </div>
        </div>
    );
}

function Columns({ title, rows }) {
    const max = Math.max(1, ...rows.map(r => r[1]));
    return (
        <div className={`${cardCls} p-4 min-w-0`}>
            <h3 className="font-bold text-stone-800 text-sm">{title}</h3>
            <div className="mt-4 flex items-end gap-1 h-36">
                {rows.map(([k, v]) => (
                    <div key={k} className="flex-1 min-w-0 flex flex-col items-center justify-end h-full" title={`${k}: ${v} bids`}>
                        <span className="text-[10px] font-bold text-stone-700 mb-0.5">{v || ''}</span>
                        <div className="w-full max-w-[1.75rem] rounded-t bg-amber-500" style={{ height: `${(v / max) * 80}%`, minHeight: v ? 2 : 0 }} />
                        <span className="text-[9px] text-stone-400 mt-1 whitespace-nowrap">{k}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Counted from this device's clock now, not from the read time: the saved data gets older,
// so a bid that has already ended says "Closed", never "Ends today".
function DaysLeft({ end }) {
    const ms = new Date(end) - Date.now();
    if (ms < 0) return <Badge className="bg-stone-100 text-stone-500">Closed</Badge>;
    const left = Math.floor(ms / 86400000);
    const cls = left <= 2 ? 'bg-orange-50 text-orange-700' : 'bg-stone-100 text-stone-600';
    // Last 24 hours: hours and minutes ("Ends today" was wrong for a bid ending tomorrow morning).
    const min = Math.floor(ms / 60000), h = Math.floor(min / 60);
    return <Badge className={cls}>{left === 0 ? (h ? `${h} h ${min % 60} min left` : `${min} min left`) : `${left} day${left === 1 ? '' : 's'} left`}</Badge>;
}

// GeM's item category; long lists open with a tap.
function ItemCategory({ text }) {
    const [all, setAll] = useState(false);
    const long = text.length > 130;
    return (
        <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Item category</p>
            <p className="font-bold text-stone-800 leading-snug break-words">{long && !all ? `${text.slice(0, 110)}…` : text}</p>
            {long && <button type="button" onClick={() => setAll(a => !a)} className="mt-0.5 text-xs font-semibold text-amber-700 cursor-pointer">{all ? 'Show less' : 'Show all'}</button>}
        </div>
    );
}

function SearchBox({ value, onChange, placeholder }) {
    return (
        <div className="relative flex-1 min-w-[10rem] max-w-xs">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} aria-label={placeholder} />
        </div>
    );
}

function Overview({ district }) {
    const open = OPEN.filter(b => !district || b.dist === district);
    const week = open.filter(b => b.left <= 7).length;
    const sellers = new Set(RESULTS.flatMap(r => r.fin.map(f => f.seller)));
    const l1Value = RESULTS.reduce((a, r) => a + (r.l1?.price || 0), 0);
    const byDistrict = DISTRICTS.map(d => [d, TOTALS[d]]);
    const total = district ? TOTALS[district] : DISTRICTS.reduce((a, d) => a + TOTALS[d], 0);
    // "part read" only when fewer bids were read than GeM counted (the 19 Dec mockup data); a full read has none.
    const partNote = OPEN_ROWS.filter(r => !district || DISTRICTS[r[7]] === district).length < total ? ' (part read)' : '';
    const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(READ_AT.getTime() + i * 86400000);
        return [d.toLocaleDateString('en-IN', { day: '2-digit', timeZone: 'Asia/Kolkata' }), open.filter(b => b.left === i).length];
    });
    const sellerWins = topCounts(RESULTS.flatMap(r => r.fin.filter(f => f.rank === 'L1').map(f => ({ s: f.seller }))), 's', 6);
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Stat label="Open bids" value={total} note={district || 'All 5 districts'} />
                <Stat label="Ending in 7 days" value={week} note={partNote ? 'Part read' : ''} />
                <Stat label="Results with prices" value={RESULTS.length} note={`Patan · read ${RESULTS_READ_AT.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', timeZone: 'Asia/Kolkata' })}`} />
                <Stat label="L1 value" value={lakh(l1Value)} note={`${sellers.size} sellers`} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <BarList title="Open bids by district" rows={byDistrict} highlight={(k) => k === district} />
                <Columns title={`Bids ending, next 7 days${partNote}`} rows={days} />
                <BarList title="Top categories (open bids)" rows={topCounts(open, 'cat', 8)} />
                <BarList title="Most L1 wins (Patan results)" rows={sellerWins} />
            </div>
        </div>
    );
}

function OpenBids({ district }) {
    const [cat, setCat] = useState('');
    const [dept, setDept] = useState('');
    const [ending, setEnding] = useState('');
    const [sort, setSort] = useState('end');
    const [q, setQ] = useState('');
    const [added, setAdded] = useState({});
    const [limit, setLimit] = useState(20);
    const base = useMemo(() => OPEN.filter(b => !district || b.dist === district), [district]);
    const baseTotal = district ? TOTALS[district] : DISTRICTS.reduce((a, d) => a + TOTALS[d], 0);
    const cats = useMemo(() => topCounts(base, 'cat', 40), [base]);
    const depts = useMemo(() => topCounts(base, 'd', 40), [base]);
    const shown = base
        .filter(b => !cat || b.cat === cat)
        .filter(b => !dept || b.d === dept)
        .filter(b => ending === '' || b.left <= Number(ending))
        .filter(b => !q || lc(`${b.n} ${b.c} ${b.d}`).includes(lc(q)))
        .sort((a, b) => (sort === 'end' ? a.e.localeCompare(b.e) : sort === 'new' ? b.s.localeCompare(a.s) : b.q - a.q));
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <select className={sel} value={cat} onChange={e => setCat(e.target.value)} aria-label="Category">
                    <option value="">All categories ({cats.length})</option>
                    {cats.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}
                </select>
                <select className={sel} value={dept} onChange={e => setDept(e.target.value)} aria-label="Department">
                    <option value="">All departments</option>
                    {depts.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}
                </select>
                <select className={sel} value={ending} onChange={e => setEnding(e.target.value)} aria-label="Ending">
                    <option value="">Any end date</option>
                    <option value="0">Ending today</option>
                    <option value="3">Within 3 days</option>
                    <option value="7">Within 7 days</option>
                </select>
                <select className={sel} value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort">
                    <option value="end">Ending soonest</option>
                    <option value="new">Newest first</option>
                    <option value="qty">Biggest quantity</option>
                </select>
                <SearchBox value={q} onChange={setQ} placeholder="Search bid no., item or department" />
            </div>
            <p className="text-xs text-stone-500"><span className="font-bold text-stone-700">{shown.length} open bids</span>{base.length < baseTotal ? ` (sample: the ${base.length} ending soonest of ${baseTotal})` : ''} · from GeM, read {READ_AT.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })}</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {shown.slice(0, limit).map(b => (
                    <div key={b.n} className={`${cardCls} p-4 min-w-0 flex flex-col gap-2`}>
                        <div className="flex items-center justify-between gap-2">
                            <a href={`https://bidplus.gem.gov.in/showbidDocument/${b.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-stone-500 min-w-0 truncate hover:text-stone-800">{b.n}<ExternalLink className="w-3 h-3 shrink-0" /></a>
                            <DaysLeft end={b.e} />
                        </div>
                        <p className="font-bold text-stone-800 leading-snug break-words">{b.c.length > 110 ? `${b.c.slice(0, 110)}…` : b.c}</p>
                        <p className="text-sm text-stone-600">{b.d}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
                            <span>{b.dist}</span>
                            <span>Qty <b className="text-stone-700">{Number(b.q).toLocaleString('en-IN')}</b></span>
                            <span>Start <b className="text-stone-700">{fmtDate(b.s)}</b></span>
                            <span>End <b className="text-stone-700">{fmtDate(b.e)}, {fmtTime(b.e)}</b></span>
                        </div>
                        <div className="pt-1">
                            {added[b.n]
                                ? <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold"><Check className="w-3.5 h-3.5" /> In Tender Information</span>
                                : <button type="button" onClick={() => setAdded(a => ({ ...a, [b.n]: true }))} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 bg-white text-stone-700 text-xs font-bold cursor-pointer"><Plus className="w-3.5 h-3.5" /> Add to Tender Information</button>}
                        </div>
                    </div>
                ))}
            </div>
            {shown.length > limit && <div className="text-center"><button type="button" onClick={() => setLimit(l => l + 20)} className="px-4 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700 cursor-pointer">Show more ({shown.length - limit})</button></div>}
            {!shown.length && <div className={`${cardCls} p-6 text-center text-sm text-stone-500`}>No open bids for this filter</div>}
        </div>
    );
}

function Results() {
    const [cat, setCat] = useState('');
    const [seller, setSeller] = useState('');
    const [q, setQ] = useState('');
    const cats = useMemo(() => topCounts(RESULTS, 'cat', 40), []);
    const shown = RESULTS
        .filter(r => !cat || r.cat === cat)
        .filter(r => !seller || r.fin.some(f => lc(f.seller).includes(lc(seller))))
        .filter(r => !q || lc(`${r.n} ${r.c} ${r.full} ${r.d}`).includes(lc(q)))
        .sort((a, b) => b.e.localeCompare(a.e));
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <select className={sel} value={cat} onChange={e => setCat(e.target.value)} aria-label="Category">
                    <option value="">All categories</option>
                    {cats.map(([c, n]) => <option key={c} value={c}>{c} ({n})</option>)}
                </select>
                <SearchBox value={seller} onChange={setSeller} placeholder="Seller name" />
                <SearchBox value={q} onChange={setQ} placeholder="Bid no., item or department" />
            </div>
            <p className="text-xs text-stone-500"><span className="font-bold text-stone-700">{shown.length} results</span> · Patan bids with published prices · read {RESULTS_READ_AT.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {shown.map(r => (
                    <div key={r.n} className={`${cardCls} p-4 min-w-0 flex flex-col gap-2`}>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-stone-500 truncate">{r.n}</span>
                            <span className="text-xs text-stone-500 whitespace-nowrap">Ended {fmtDate(r.e)}</span>
                        </div>
                        <ItemCategory text={r.full} />
                        <p className="text-sm text-stone-600">{r.d}{r.q ? ` · Qty ${Number(r.q).toLocaleString('en-IN')}` : ''}</p>
                        <div className="rounded-xl border border-stone-100 divide-y divide-stone-100">
                            {r.fin.slice(0, 3).map(f => (
                                <div key={f.rank + f.seller} className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                    <Badge className={f.rank === 'L1' ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'}>{f.rank || '-'}</Badge>
                                    <span className={`flex-1 min-w-0 truncate ${f.rank === 'L1' ? 'font-bold text-stone-800' : 'text-stone-600'}`}>{f.seller}</span>
                                    <span className="font-semibold text-stone-700 whitespace-nowrap">{rupee(f.price)}</span>
                                </div>
                            ))}
                        </div>
                        {r.priced > 3 && <p className="text-[11px] text-stone-400">{r.priced} sellers priced</p>}
                    </div>
                ))}
            </div>
            {!shown.length && <div className={`${cardCls} p-6 text-center text-sm text-stone-500`}>No results for this filter</div>}
        </div>
    );
}

function Sellers() {
    const [q, setQ] = useState('');
    const rows = useMemo(() => {
        const m = new Map();
        RESULTS.forEach(r => r.fin.forEach(f => {
            const s = m.get(f.seller) || { seller: f.seller, bids: 0, l1: 0, l1Value: 0, cats: new Set() };
            s.bids += 1; s.cats.add(r.cat);
            if (f.rank === 'L1') { s.l1 += 1; s.l1Value += f.price || 0; }
            m.set(f.seller, s);
        }));
        return [...m.values()].sort((a, b) => b.l1 - a.l1 || b.bids - a.bids);
    }, []);
    const shown = rows.filter(s => !q || lc(s.seller).includes(lc(q)));
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <SearchBox value={q} onChange={setQ} placeholder="Seller name" />
                <span className="text-xs text-stone-500"><b className="text-stone-700">{shown.length} sellers</b> in Patan results</span>
            </div>
            <div className={`${cardCls} overflow-x-auto`}>
                <table className="w-full text-xs sm:text-sm">
                    <thead>
                        <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-stone-400 border-b border-stone-100">
                            <th className="pl-4 pr-2 py-2.5">Seller</th>
                            <th className="px-2 sm:px-3 py-2.5 text-right">Bids</th>
                            <th className="px-2 sm:px-3 py-2.5 text-right">L1</th>
                            <th className="pl-2 pr-4 sm:px-3 py-2.5 text-right whitespace-nowrap">L1 value</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shown.slice(0, 40).map(s => (
                            <tr key={s.seller} className="border-b border-stone-50 last:border-0">
                                <td className="pl-4 pr-2 py-2 text-stone-800 font-semibold">{s.seller}</td>
                                <td className="px-2 sm:px-3 py-2 text-right">{s.bids}</td>
                                <td className="px-2 sm:px-3 py-2 text-right">{s.l1}</td>
                                <td className="pl-2 pr-4 sm:px-3 py-2 text-right whitespace-nowrap">{s.l1 ? rupee(s.l1Value) : '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default function GemDashboardMockup() {
    const [tab, setTab] = useState('overview');
    const [district, setDistrict] = useState('Patan');
    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'open', label: 'Open bids' },
        { id: 'results', label: 'Results' },
        { id: 'sellers', label: 'Sellers' },
    ];
    return (
        <div className="space-y-4 min-w-0">
            <div className="flex gap-1 border-b border-stone-200 overflow-x-auto overflow-y-hidden">
                {tabs.map(t => (
                    <button key={t.id} type="button" onClick={() => setTab(t.id)}
                        className={`shrink-0 px-4 py-2 text-sm font-semibold border-b-2 -mb-px cursor-pointer ${tab === t.id ? 'border-amber-500 text-stone-900' : 'border-transparent text-stone-400'}`}>{t.label}</button>
                ))}
            </div>
            {(tab === 'overview' || tab === 'open') && (
                <div className="flex flex-wrap items-center gap-2">
                    <select className={sel} value="Gujarat" disabled aria-label="State"><option>Gujarat</option></select>
                    <select className={sel} value={district} onChange={e => setDistrict(e.target.value)} aria-label="District">
                        <option value="">All 5 districts</option>
                        {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
            )}
            {tab === 'overview' && <Overview district={district} />}
            {tab === 'open' && <OpenBids key={district} district={district} />}
            {tab === 'results' && <Results />}
            {tab === 'sellers' && <Sellers />}
        </div>
    );
}
