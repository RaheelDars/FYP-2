import { Calendar, Clock, Video, User as UserIcon, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { countdown } from './SessionTime';
import SessionDetails from './SessionDetails';
import { UnreadBadge } from './Inbox';

const MeetingCard = ({ meeting, now, userRole }) => {
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (date) => {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const otherUser = userRole === 'mentor' ? meeting.learner : meeting.mentor;
    const isUpcoming = Date.parse(meeting.scheduledAt) > now;

    return (
        <div className="interactive-card">
            <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
                <div className="flex-1">
                    <h3 className="font-bold text-slate-900 text-lg mb-1">{meeting.subject}</h3>
                    {meeting.description && (
                        <p className="text-slate-600 text-sm mb-3">{meeting.description}</p>
                    )}

                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <UserIcon className="w-4 h-4" />
                        <span>with <span className="font-medium text-slate-700">{otherUser?.name}</span></span>
                    </div>
                </div>

                {isUpcoming && meeting.status === 'scheduled' && (
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                        {countdown(meeting, now)}
                    </span>
                )}
            </div>

            <div className="flex flex-wrap gap-4 mb-5 text-sm border-y border-slate-100 py-4">
                <div className="flex items-center gap-2 text-slate-600">
                    <Calendar className="w-4 h-4 text-primary-500" />
                    <span className="font-medium">{formatDate(meeting.scheduledAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Clock className="w-4 h-4 text-primary-600" />
                    <span className="font-medium">{formatTime(meeting.scheduledAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Video className="w-4 h-4 text-primary-600" />
                    <span className="font-medium">{meeting.duration} min</span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {['scheduled', 'in-progress'].includes(meeting.status) && meeting.meetingLink && (
                    <a
                        href={meeting.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-grow btn-primary flex items-center justify-center gap-2 text-sm"
                    >
                        <Video className="w-4 h-4" />
                        Join Meet
                    </a>
                )}

                <Link
                    to={`/chat?room=${meeting._id}&name=${encodeURIComponent(otherUser?.name || "Chat")}`}
                    className="flex-1 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold hover:bg-indigo-100 transition text-sm flex items-center justify-center gap-2 border border-indigo-100"
                >
                    Chat <UnreadBadge room={meeting._id} />
                </Link>

                <SessionDetails session={meeting} now={now} />
            </div>
        </div>
    );
};

export default MeetingCard;
