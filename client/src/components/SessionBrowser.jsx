import { useState } from 'react';
import { Search, Calendar, X } from 'lucide-react';

export function sessionStatus(session, now) {
    if (session.status === 'completed') return 'Completed';
    if (session.status === 'cancelled') return 'Cancelled';
    const start = Date.parse(session.scheduledAt);
    if (!Number.isFinite(start)) return session.status;
    if (start > now) return 'Upcoming';
    return start + session.duration * 60000 > now ? 'In session' : 'Ended';
}

export function localDate(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function useSessionBrowser(records, now) {
    const [query, setQuery] = useState('');
    const [date, setDate] = useState('');
    const [filter, setFilter] = useState('All');
    const match = query.toLowerCase().trim();
    const results = records.filter(s => {
        const fields = [s.subject, s.topic, s.description, s.learner?.name, s.mentor?.name, s.mentor?.user?.name];
        return (!date || localDate(s.scheduledAt) === date) &&
            (!match || fields.some(field => field?.toLowerCase().includes(match)));
    });
    const visible = results.filter(s => filter === 'All' || sessionStatus(s, now) === filter);
    function reset() {
        setQuery('');
        setDate('');
        setFilter('All');
    }
    return { query, setQuery, date, setDate, filter, setFilter, results, visible, reset, now };
}

export function SessionFilters({ browser, options }) {
    const { query, setQuery, date, setDate, filter, setFilter, results, now, reset } = browser;
    return (
        <div className="my-5 space-y-4">
            <div className="flex flex-wrap gap-3 items-center">
                <label className="flex flex-auto items-center gap-3 px-4 bg-white border border-slate-200 rounded-xl focus-within:border-primary-500">
                    <Search size={17} className="text-slate-500" />
                    <input type="search" aria-label="Search sessions" placeholder="Search topic or participant"
                        className="py-3 w-full text-sm outline-none" value={query} onChange={e => setQuery(e.target.value)} />
                </label>
                <label className="flex items-center gap-2 px-3 bg-white border border-slate-200 rounded-xl focus-within:border-primary-500">
                    <Calendar size={16} className="text-primary-600" />
                    <input type="date" aria-label="Session date" className="py-3 text-sm bg-white" value={date} onChange={e => setDate(e.target.value)} />
                </label>
                {(query || date || filter !== 'All') && <button onClick={reset} className="flex items-center gap-1 text-sm text-primary-700 font-medium p-2">
                    <X size={15} />Reset
                </button>}
            </div>
            <div className="flex flex-wrap gap-2">
                {options.map(label => {
                    const count = label === 'All' ? results.length : results.filter(s => sessionStatus(s, now) === label).length;
                    return <button key={label} aria-pressed={label === filter} onClick={() => setFilter(label)}
                        className={'inline-flex gap-2 items-center rounded-lg text-sm font-medium px-3 py-2 border ' +
                            (label === filter ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-slate-700 border-slate-200 hover:border-primary-300')}>
                        {label}<span className="text-xs tabular-nums">{count}</span>
                    </button>;
                })}
            </div>
        </div>
    );
}
