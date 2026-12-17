import { Link } from 'react-router-dom';
import { Clock, MessageSquare, User, Video } from 'lucide-react';
import { countdown } from './SessionTime';
import SessionDetails from './SessionDetails';
import { UnreadBadge } from './Inbox';

const statusStyles = {
    completed: 'bg-emerald-50 text-emerald-800',
    accepted: 'bg-emerald-50 text-emerald-800',
    cancelled: 'bg-rose-50 text-rose-700',
    pending: 'bg-amber-50 text-amber-800',
    'in session': 'bg-emerald-50 text-emerald-800',
    ended: 'bg-slate-100 text-slate-700'
};

export default function SessionPanel({ session, userId, now = Date.now(), status = session.status, featured, history, children }) {
    const date = new Date(session.scheduledAt);
    const hasDate = Number.isFinite(date.getTime());
    const participant = session.learner?._id === userId ? session.mentor?.user || session.mentor : session.learner;
    const joinable = status !== 'Ended' && session.meetingLink && ['scheduled', 'in-progress'].includes(session.status);
    const remaining = !history && countdown(session, now);
    const time = { hour: 'numeric', minute: '2-digit' };
    const end = new Date(date.getTime() + session.duration * 60000);

    return (
        <article className={'overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ' +
            (featured ? 'border-primary-200' : 'border-slate-200')}>
            {featured && <div className="welcome-panel !rounded-none !py-3 !px-5 text-sm font-semibold">
                <span className="flex items-center gap-2"><Video size={17} />Next session</span>
                <span className="text-primary-100">{date.toLocaleDateString('en-US', {weekday:'long'})}</span>
            </div>}
            <div className="p-5 sm:p-6">
                <div className="flex items-start gap-4">
                    {hasDate && <time dateTime={date.toISOString()} className="w-14 shrink-0 rounded-xl border border-primary-100 text-center overflow-hidden">
                        <span className="block bg-primary-50 py-1 text-xs uppercase font-bold tracking-wide text-primary-700">
                            {date.toLocaleDateString('en-US', {month:'short'})}
                        </span>
                        <span className="block font-heading text-2xl py-1 font-semibold">{date.getDate()}</span>
                    </time>}
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className={featured ? 'text-2xl' : 'text-xl'}>{session.subject || session.topic}</h2>
                            <span className={'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 capitalize text-xs font-semibold ' +
                                (statusStyles[status.toLowerCase()] || 'bg-primary-50 text-primary-700')}>
                                <span className="w-1.5 h-1.5 bg-current rounded-full" />{status}
                            </span>
                        </div>
                        {participant?.name && <p className="mt-1.5 text-sm text-slate-600 flex items-center gap-1.5">
                            <User size={15} />with {participant.name}
                        </p>}
                    </div>
                </div>
                {session.description && !history && <p className="mt-4 text-sm leading-relaxed text-slate-600 line-clamp-3">{session.description}</p>}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-4 text-sm text-slate-600 tabular-nums">
                    <Clock size={16} className="text-primary-600" />
                    {hasDate ? <span>{date.toLocaleTimeString('en-US', time)}
                        {session.duration > 0 && <> &ndash; {end.toLocaleTimeString('en-US', time)}</>}
                    </span> : 'Time to be confirmed'}
                    {session.duration > 0 && <span className="border-l border-slate-200 pl-3" title="Total duration">{session.duration} min</span>}
                    {remaining && <span className="basis-full font-semibold text-primary-700">{remaining}</span>}
                    {history && session.rating > 0 && <span className="text-amber-800 bg-amber-50 px-2 py-1 rounded-lg text-xs font-semibold">Rating: {session.rating}/5</span>}
                    {history && hasDate && <span className="text-slate-500">{date.getFullYear()}</span>}
                    {history && <SessionDetails session={session} status={status} now={now} />}
                </div>
                {!history && <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                    {joinable && <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="btn-primary px-3 py-2">
                        <Video size={16} />Join Meet
                    </a>}
                    {session.subject && <Link className="btn-secondary px-3 py-2" to={'/chat?' + new URLSearchParams({room: session._id, name: participant?.name || 'Chat'})}>
                        <MessageSquare size={15} />Chat <UnreadBadge room={session._id} />
                    </Link>}
                    <SessionDetails session={session} status={status} now={now} />
                </div>}
                {children}
            </div>
        </article>
    );
}
