import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, Clock, Search, CheckCircle, History, XCircle } from 'lucide-react';
import { SessionFilters, useSessionBrowser, sessionStatus } from '../../components/SessionBrowser';
import SessionPanel from '../../components/SessionPanel';

function ScheduleCalendar({ sessions, selected, onSelect }) {
    const today = new Date();
    const [month, setMonth] = useState(() => new Date(sessions[0]?.scheduledAt || Date.now()));
    const year = month.getFullYear();
    const index = month.getMonth();
    const first = new Date(year, index, 1).getDay();
    const days = new Date(year, index + 1, 0).getDate();
    const booked = new Set(sessions.map(s => new Date(s.scheduledAt).toDateString()));
    const move = offset => {
        setMonth(new Date(year, index + offset, 1));
        onSelect(null);
    };

    return (
        <aside className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <h2 aria-live="polite" className="text-lg">{month.toLocaleDateString('en-US', {month:'long', year:'numeric'})}</h2>
                <div className="flex gap-1">
                    <button className="p-2 hover:bg-slate-100 rounded-lg" aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
                    <button className="p-2 hover:bg-slate-100 rounded-lg" aria-label="Next month" onClick={() => move(1)}><ChevronRight size={16} /></button>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center text-sm tabular-nums mt-4">
                {['Su','Mo','Tu','We','Th','Fr','Sa'].map(day => <span key={day} className="text-xs text-slate-500 mb-2">{day}</span>)}
                {Array.from({length: first}, (_, i) => <span key={'blank' + i} />)}
                {Array.from({length: days}, (_, i) => {
                    const date = new Date(year, index, i + 1);
                    const scheduled = booked.has(date.toDateString());
                    const current = date.toDateString() === today.toDateString();
                    const pressed = selected?.toDateString() === date.toDateString();
                    return <button key={i} aria-label={date.toDateString() + (scheduled ? ', booked' : '')}
                        aria-pressed={pressed} onClick={() => onSelect(pressed ? null : date)}
                        aria-current={current ? 'date' : undefined}
                        className={'grid place-items-center mx-auto rounded-lg w-8 h-8 hover:ring-2 hover:ring-primary-300 ' +
                            (scheduled ? 'bg-primary-600 text-white font-semibold ' : 'text-slate-700 ') +
                            (pressed ? 'ring-2 ring-primary-800 ring-offset-2' : current ? 'ring-1 ring-primary-500 ring-offset-1' : '')}>
                        {i + 1}{scheduled && <span className="sr-only"> has a session</span>}
                    </button>;
                })}
            </div>
            <div className="mt-4 border-t border-slate-100 pt-4 flex gap-5 text-xs text-slate-600">
                <span className="flex gap-2 items-center"><span className="w-3 h-3 border border-primary-500 rounded" />Today</span>
                <span className="flex gap-2 items-center"><span className="w-3 h-3 bg-primary-600 rounded" />Session</span>
            </div>
        </aside>
    );
}

export function Sessions() {
    const { upcomingSessions, liveSessions, now, user } = useOutletContext();
    const [selected, setSelected] = useState(null);
    const matches = s => !selected || new Date(s.scheduledAt).toDateString() === selected.toDateString();
    const visible = upcomingSessions.filter(matches);
    const active = liveSessions.filter(matches);
    const count = visible.length;
    const minutes = visible.reduce((sum, s) => sum + Number(s.duration || 0), 0);

    return (
        <section>
            <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <img src="/upcoming.svg" alt="" width="88" height="72" className="w-12 sm:w-20 shrink-0" />
                    <div>
                        <h1 className="text-2xl sm:text-3xl">Upcoming Sessions</h1>
                        <p className="text-sm text-slate-600 mt-1">{count} {count === 1 ? 'upcoming session' : 'upcoming sessions'} &middot; {minutes} min total{active.length > 0 && <span> &middot; {active.length} live</span>}</p>
                    </div>
                </div>
                <Link to="/find-mentor" className="btn-primary"><Search size={16} />Find a Mentor</Link>
            </div>
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
                <div className="grid gap-4 min-w-0">
                    {selected && <div className="flex items-center justify-between gap-3 bg-primary-50 rounded-xl p-3 text-sm text-primary-900">
                        <strong>{selected.toDateString()}</strong>
                        <button onClick={() => setSelected(null)} className="font-medium underline">Show all</button>
                    </div>}
                    {active.map(session => (
                        <SessionPanel key={session._id} session={session} now={now} userId={user._id} status="In session" />
                    ))}
                    {visible.map(session => (
                        <SessionPanel key={session._id} session={session} userId={user._id} now={now} featured={session === upcomingSessions[0]} />
                    ))}
                    {!count && !active.length && <div className="card text-center flex flex-col items-center justify-center min-h-72">
                        <Calendar className="p-4 bg-primary-50 rounded-2xl text-primary-600 mb-4" size={64} />
                        <h2 className="text-xl mb-2">No upcoming sessions</h2>
                        <p className="text-sm text-slate-600">{selected ? 'No booking for this date.' : 'Your next booking will appear here.'}</p>
                        <Link className="mt-5 btn-secondary" to="/meetings">My meetings</Link>
                    </div>}
                </div>
                <ScheduleCalendar sessions={[...liveSessions, ...upcomingSessions]} selected={selected} onSelect={setSelected} />
            </div>
        </section>
    );
}

export function Activity() {
    const { activity, user, now } = useOutletContext();
    const statuses = ['Completed', 'Upcoming', 'Cancelled'];
    const history = activity.filter(s => statuses.includes(sessionStatus(s, now)));
    const browser = useSessionBrowser(history, now);
    const completed = history.filter(s => s.status === 'completed');
    const minutes = completed.reduce((sum, s) => sum + Number(s.duration || 0), 0);
    const stats = [
        [CheckCircle, 'Completed', completed.length],
        [Clock, 'Session time', Math.floor(minutes / 60) + 'h ' + minutes % 60 + 'm'],
        [XCircle, 'Cancelled', history.filter(s => s.status === 'cancelled').length]
    ];
    return (
        <section>
            <h1 className="text-2xl sm:text-3xl mb-5 flex items-center gap-3">
                <img src="/session-history.svg" alt="" width="88" height="72" className="w-12 sm:w-16 shrink-0" />
                Session history
            </h1>
            <div className="welcome-panel !grid !grid-cols-3 !gap-2 !px-3 sm:!px-6">
                {stats.map(([Icon, label, value]) => <div key={label} className="pl-2 sm:pl-5 border-l first:border-0 border-white/25">
                    <p className="flex items-center gap-2 text-xs sm:text-sm text-primary-100"><Icon size={16} className="hidden sm:block" />{label}</p>
                    <strong className="text-lg sm:text-3xl font-heading block mt-1">{value}</strong>
                </div>)}
            </div>
            <SessionFilters browser={browser} options={['All', ...statuses]} />
            <div className="space-y-3">
                {browser.visible.map(session => <SessionPanel key={session._id} session={session} userId={user._id}
                    status={sessionStatus(session, now)} history />)}
                {!browser.visible.length && <div className="card text-center">
                    <History className="mx-auto text-primary-600 mb-3" />
                    <h2 className="text-xl">{history.length ? 'No matching sessions' : 'No sessions yet'}</h2>
                    {history.length ? <button className="mt-3 text-primary-700" onClick={browser.reset}>Clear filters</button>
                        : <Link to="/dashboard/sessions" className="inline-block mt-3 text-primary-700">View upcoming sessions</Link>}
                </div>}
            </div>
        </section>
    );
}
