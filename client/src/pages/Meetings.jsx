import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';
import SessionPanel from '../components/SessionPanel';
import { ScheduleFields, useSchedule, useSessionClock } from '../components/SessionTime';
import { localDate, SessionFilters, sessionStatus, useSessionBrowser } from '../components/SessionBrowser';
import { RefreshCw, Calendar, XCircle, Star } from 'lucide-react';

function Reschedule({ meeting, busy, onSave }) {
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState('');
    const schedule = useSchedule(meeting);
    async function submit(event) {
        event.preventDefault();
        if (!schedule.valid || !(schedule.start > new Date())) return setError('Choose a valid future time and duration.');
        setError('');
        try {
            await onSave(meeting, { scheduledAt: schedule.start.toISOString(), duration: Number(schedule.duration) });
            setEditing(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to reschedule. Please try again.');
        }
    }
    if (!editing) return <button disabled={busy} onClick={() => {
            const start = new Date(meeting.scheduledAt);
            schedule.setDate(localDate(start));
            schedule.setTime(start.toTimeString().slice(0, 5));
            schedule.changeDuration(meeting.duration);
            setEditing(true);
        }}
        className="inline-flex gap-2 items-center text-primary-700 text-sm font-semibold hover:underline">
        <Calendar size={15} />Reschedule
    </button>;
    return <form onSubmit={submit} className="w-full bg-slate-50 p-4 rounded-xl space-y-3 text-sm">
        <p className="font-semibold">Reschedule for both participants</p>
        <p className="text-slate-600">Your local time ({Intl.DateTimeFormat().resolvedOptions().timeZone})</p>
        <ScheduleFields schedule={schedule} />
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="flex gap-3 flex-wrap">
            <button disabled={busy} className="btn-primary px-3 py-2">Save changes</button>
            <button disabled={busy} type="button" onClick={() => { setError(''); setEditing(false); }}>Discard</button>
        </div>
    </form>;
}

const headers = () => ({ 'x-auth-token': localStorage.getItem('token') });

export default function Meetings() {
    const [meetings, setMeetings] = useState([]);
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(true);
    const now = useSessionClock();
    const user = JSON.parse(localStorage.getItem('user'));
    const browser = useSessionBrowser(meetings, now);
    const { visible } = browser;

    const requestId = useRef(0);
    const saving = useRef(false);
    async function load() {
        if (saving.current) return;
        const id = ++requestId.current;
        setBusy(true);
        setError('');
        try {
            const { data } = await axios.get(API_URL + '/api/meetings', { headers: headers() });
            if (id !== requestId.current) return;
            setMeetings(data.meetings);
        } catch {
            if (id === requestId.current) setError('Could not load meetings. Try refreshing.');
        } finally {
            if (id === requestId.current) setBusy(false);
        }
    }

    useEffect(() => {
        load();
        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') load();
        }, 30000);
        window.addEventListener('focus', load);
        return () => {
            clearInterval(timer);
            window.removeEventListener('focus', load);
        };
    }, []);

    async function reschedule(meeting, changes) {
        setBusy(true);
        saving.current = true;
        requestId.current++;
        setNotice('');
        try {
            const { data } = await axios.put(API_URL + '/api/meetings/' + meeting._id, changes, { headers: headers() });
            setMeetings(list => list.map(m => m._id === meeting._id ? data.meeting : m));
            browser.reset();
            setNotice(meeting.subject + ' rescheduled for ' + new Date(data.meeting.scheduledAt).toLocaleString());
        } finally {
            saving.current = false;
            setBusy(false);
        }
    }

    async function update(event, meeting, cancel) {
        event.preventDefault();
        if (!window.confirm(cancel ? 'Cancel this meeting for both participants?' : 'Mark this meeting as completed?')) return;
        setBusy(true);
        setError('');
        saving.current = true;
        requestId.current++;
        setNotice('');
        const url = API_URL + '/api/meetings/' + meeting._id;
        try {
            if (cancel) await axios.delete(url, { headers: headers() });
            else {
                const rating = Number(new FormData(event.currentTarget).get('rating'));
                await axios.post(url + '/complete', rating ? { rating } : {}, { headers: headers() });
            }
            setNotice(cancel ? 'Meeting cancelled.' : 'Meeting completed.');
            saving.current = false;
            await load();
        } catch (err) {
            saving.current = false;
            setError(err.response?.data?.message || 'Update failed. Please try again.');
            setBusy(false);
        }
    }

    const next = meetings.filter(m => sessionStatus(m, now) === 'Upcoming')
        .sort((a,b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))[0];
    const live = meetings.filter(m => sessionStatus(m, now) === 'In session');
    const priority = ['In session', 'Upcoming', 'Ended', 'Completed', 'Cancelled'];
    visible.sort((a, b) => {
        const state = sessionStatus(a, now);
        return priority.indexOf(state) - priority.indexOf(sessionStatus(b, now)) ||
            (state === 'Upcoming' ? 1 : -1) * (Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
    });

    return (
        <section className="pt-6">
            <div className="welcome-panel">
                <div className="flex items-center gap-4">
                    <img src="/video-meeting.svg" alt="" width="88" height="72" className="w-14 sm:w-20 shrink-0" />
                    <div>
                        <h1 className="text-2xl sm:text-3xl">My meetings</h1>
                        <p className="text-sm mt-1 text-primary-100">
                            {live.length ? live.length + ' in session' : next ? 'Next: ' + next.subject + ' | ' +
                                new Date(next.scheduledAt).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
                                : 'No upcoming meetings'}
                        </p>
                    </div>
                </div>
                <button className="btn-secondary py-2 px-4" disabled={busy} onClick={load}>
                    <RefreshCw size={15} className={busy ? 'animate-spin' : ''} />Refresh
                </button>
            </div>
            <SessionFilters browser={browser} options={['All', 'Upcoming', 'Completed', 'Cancelled']} />
            {notice && <p role="status" className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-800">{notice}</p>}
            {error && <p role="alert" className="text-red-700 mb-4">{error}</p>}
            {busy && <p role="status">Updating meetings...</p>}
            {!busy && !error && !visible.length && <p className="card">No meetings in this view. <Link className="text-primary-700" to="/find-mentor">Find a mentor</Link></p>}
            <div className="grid items-start gap-5 xl:grid-cols-2">
                {visible.map(m => {
                    const status = sessionStatus(m, now);
                    const learner = m.learner?._id === user?.id;
                    return (
                        <SessionPanel key={m._id} session={m} userId={user.id} status={status} now={now}>
                            {status === 'Upcoming' && <div className="mt-4 border-t pt-4 flex flex-wrap justify-between items-center gap-4">
                                <Reschedule key={m.updatedAt} meeting={m} busy={busy} onSave={reschedule} />
                                <button disabled={busy} onClick={e => update(e, m, true)}
                                    className="inline-flex gap-2 items-center text-sm text-red-700 font-medium hover:underline"><XCircle size={15} />Cancel meeting</button>
                            </div>}
                            {(status === 'Ended' || (status === 'Completed' && learner && !m.learnerConfirmed && !m.rating)) && <form className="flex flex-wrap items-center gap-3 mt-3" onSubmit={e => update(e, m, false)}>
                                {learner && <select name="rating" aria-label="Rate mentor" className="rounded-lg p-2 border">
                                    <option value="">Rate mentor (optional)</option>
                                    {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} / 5</option>)}
                                </select>}
                                <button disabled={busy} className="btn-secondary text-sm">{status === 'Completed' ? 'Confirm completion' : 'Mark completed'}</button>
                            </form>}
                            {status === 'Completed' && !learner && !m.learnerConfirmed && !m.rating &&
                                <p className="mt-2 text-sm text-slate-600">Waiting for learner confirmation.</p>}
                            {m.rating && <p className="mt-3 flex items-center gap-2 text-sm font-medium"><Star size={16} className="text-amber-600" />Rating: {m.rating} / 5</p>}
                        </SessionPanel>
                    );
                })}
            </div>
        </section>
    );
}
