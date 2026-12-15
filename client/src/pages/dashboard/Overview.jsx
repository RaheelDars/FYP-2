import { displayName } from '../../displayName';
import { Link, useOutletContext } from 'react-router-dom';
import { Calendar, CheckCircle, Trophy, ArrowRight, Clock } from 'lucide-react';
import SessionPanel from '../../components/SessionPanel';
import MeetingCard from '../../components/MeetingCard';
import SessionDetails from '../../components/SessionDetails';

function Metric({ to, icon: Icon, illustration, title, value }) {
    return (
        <Link to={to} className="interactive-card flex flex-row-reverse items-center justify-end gap-4 relative [container-type:inline-size]">
            <img src={illustration} alt="" className="absolute right-4 w-[clamp(0px,calc((100cqw_-_210px)*1.1),72px)]" />
            <div>
                <span className="text-sm text-slate-600 font-medium">{title}</span>
                <strong className="block text-2xl font-heading tabular-nums">{value}</strong>
            </div>
            <span className="metric-icon"><Icon size={21} /></span>
        </Link>
    );
}

export default function Overview() {
    const { user, profile, upcomingSessions, liveSessions, now, completedCount } = useOutletContext();
    const next = upcomingSessions[0];
    return (
        <section className="space-y-7">
            <div className="welcome-panel">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-primary-100 mb-2">{user.role} dashboard</p>
                    <h1 className="text-2xl sm:text-3xl">Welcome back, {displayName(user.name)}!</h1>
                </div>
                <Link to="/meetings" className="btn-secondary text-sm">My meetings <ArrowRight size={16} /></Link>
            </div>
            <div className={user.role === 'mentor' ? "grid gap-4 md:grid-cols-3" : "grid gap-4 sm:grid-cols-2"}>
                <Metric to="/dashboard/sessions" icon={Calendar} illustration="/upcoming.svg" title="Upcoming Sessions" value={upcomingSessions.length} />
                <Metric to="/dashboard/activity" icon={CheckCircle} illustration="/completed.svg" title="Completed Sessions" value={completedCount} />
                {user.role === 'mentor' && <Metric to="/dashboard/rewards" icon={Trophy} illustration="/rewards.svg"
                    title={profile?.level || 'Mentor'} value={(profile?.points || 0) + ' XP'} />}
            </div>
            {liveSessions.map(session => (
                <SessionPanel key={session._id} session={session} now={now} status="In session" userId={user._id} />
            ))}
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl">Next session</h2>
                <Link to="/dashboard/sessions" className="inline-flex gap-2 items-center text-primary-700 font-medium text-sm">
                    View sessions <ArrowRight size={16} />
                </Link>
            </div>
            {!next ? (
                <div className="card text-center py-10 sm:py-12">
                    <Calendar className="mx-auto text-primary-600 bg-primary-50 p-3 w-14 h-14 rounded-2xl mb-4" />
                    <h3 className="text-lg mb-4">No upcoming sessions</h3>
                    <Link className="inline-block btn-primary" to="/find-mentor">Find a Mentor</Link>
                </div>
            ) : next.subject ? (
                <MeetingCard meeting={next} now={now} userRole={next.learner?._id === user._id ? 'learner' : 'mentor'} />
            ) : (
                <div className="card">
                    <h3 className="text-lg">{next.topic}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-slate-600 mt-3">
                        <Clock size={18} />{new Date(next.scheduledAt).toLocaleString()}
                        <SessionDetails session={next} />
                    </div>
                </div>
            )}
        </section>
    );
}
