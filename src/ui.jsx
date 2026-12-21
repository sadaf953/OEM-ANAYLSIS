// The two small pieces the dashboard uses, copied from the CRM so it looks the same.
export const cardCls = 'bg-white rounded-2xl border border-stone-100 shadow-sm';

export function Badge({ children, className = 'bg-stone-100 text-stone-600' }) {
    return <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${className}`}>{children}</span>;
}
