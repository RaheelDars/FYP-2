import { countdown } from './SessionTime';
import { useId, useRef } from 'react';

export default function SessionDetails({ session, status = session.status, now = Date.now() }) {
    const remaining = countdown(session, now);
    const end = new Date(Date.parse(session.scheduledAt) + Number(session.duration) * 60000);
    const dialog = useRef(null);
    const titleId = useId();
    const mentor = session.mentor?.user?.name || session.mentor?.name;

    return (
        <>
            <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => dialog.current.showModal()}
                className="ml-auto px-4 py-2 bg-slate-50 text-slate-600 rounded-xl font-bold hover:bg-slate-100 transition text-sm border border-slate-200"
            >
                Details
            </button>
            <dialog ref={dialog} aria-labelledby={titleId}
                className="m-auto w-11/12 max-w-md rounded-2xl p-6 sm:p-7 text-sm font-normal text-slate-700 shadow-xl backdrop:bg-slate-900/50">
                <h2 id={titleId} className="text-xl mb-3 break-words">{session.subject || session.topic}</h2>
                {session.description && <p className="mb-4 whitespace-pre-wrap break-words">{session.description}</p>}
                <div className="space-y-3 rounded-xl p-4 bg-slate-50 break-words">
                    {mentor && <p><strong>Mentor:</strong> {mentor}</p>}
                    {session.learner?.name && <p><strong>Learner:</strong> {session.learner.name}</p>}
                    <p><strong>Scheduled:</strong> {new Date(session.scheduledAt).toLocaleString()}</p>
                    {session.duration > 0 && <>
                        <p><strong>Ends:</strong> {end.toLocaleString()}</p>
                        <p><strong>Total duration:</strong> {session.duration} min</p>
                    </>}
                    {remaining && <p className="text-primary-700 font-semibold">{remaining}</p>}
                    <p className="capitalize"><strong>Status:</strong> {status}</p>
                    {session.rating > 0 && <p><strong>Rating:</strong> {session.rating} / 5</p>}
                    {session.feedback && <p><strong>Feedback:</strong> {session.feedback}</p>}
                </div>
                <form method="dialog" className="flex flex-wrap justify-end gap-3 mt-6">
                    <button className="btn-secondary">Close</button>
                    {status !== 'Ended' && session.meetingLink && ['scheduled', 'in-progress'].includes(session.status) && (
                        <a className="btn-primary" href={session.meetingLink} target="_blank" rel="noopener noreferrer">
                            Join Meet
                        </a>
                    )}
                </form>
            </dialog>
        </>
    );
}
