import HelpResources from '../components/HelpResources';
import { GraduationCap, History, MessageCircle, Video } from 'lucide-react';

const shortcuts = [
    [GraduationCap, 'Find Mentors', '/find-mentor'],
    [Video, 'My meetings', '/meetings'],
    [MessageCircle, 'Chat', '/chat'],
    [History, 'Session history', '/dashboard/activity']
];

const questions = [
    {
        title: 'How do I book my first session?',
        answer: 'Search for a skill on Find Mentors. Compare profiles and ratings, then select Book. Add your topic, choose a future date and set the start and end times in your local time zone. Select Book Session to finish.',
        action: 'Find a mentor', to: '/find-mentor'
    },
    {
        title: 'Where is my video meeting link?',
        answer: 'Open My meetings and select Join Meet on your session card. If the link is missing, select All, clear any search or date filters and press Refresh. Ended and cancelled sessions cannot be joined.',
        action: 'Open my meetings', to: '/meetings'
    },
    {
        title: 'How do I reschedule or cancel a booking?',
        answer: 'Before the session starts, open My meetings. Choose Reschedule, adjust the date or time and select Save changes. To cancel, choose Cancel meeting and confirm. Both changes apply to you and your mentor.',
        action: 'Manage meetings', to: '/meetings'
    },
    {
        title: 'How can I message my mentor?',
        answer: 'For a question about a booking, choose Chat on the meeting card. For a direct message before booking, choose Chat on the mentor card in Find Mentors.',
        action: 'Open chat', to: '/chat'
    },
    {
        title: 'Where can I check my next class and its duration?',
        answer: 'Open Upcoming to see your schedule. Pick a date on the calendar and open Details for the session. The duration is the full time between the start and end of your class.',
        action: 'View upcoming sessions', to: '/dashboard/sessions'
    },
    {
        title: 'How do I rate a mentor after a session?',
        answer: 'In My meetings, find the ended session. Choose a rating from 1 to 5 before selecting Mark completed. If your mentor already marked it complete, select Confirm completion instead. A rating is optional.',
        action: 'Go to my meetings', to: '/meetings'
    },
    {
        title: 'Where can I find past sessions and ratings?',
        answer: 'Open Session history and filter by Completed, Upcoming or Cancelled. Search by topic or date to find a specific session. Ratings you submitted appear on the session card.',
        action: 'View session history', to: '/dashboard/activity'
    }
];

export default function LearnerHelp() {
    return (
        <section className="max-w-5xl mx-auto pt-6 sm:pt-8">
            <header className="card flex items-center justify-between gap-6 lg:px-9 lg:py-8">
                <div className="flex-1 min-w-0">
                    <p className="flex items-center gap-2 text-primary-700 text-xs font-semibold uppercase tracking-widest">
                        <GraduationCap size={19} /> Learner Help Center
                    </p>
                    <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold">How can we <span className="text-primary-600">help?</span></h1>
                    <p className="mt-3 text-slate-600">Get answers about bookings, live classes and mentor feedback.</p>
                </div>
                <img src="/help-guide.jpg" alt="" className="hidden md:block w-1/4 max-w-56" width="576" height="384" />
            </header>

            <HelpResources audience="Learner" shortcuts={shortcuts} questions={questions} />
        </section>
    );
}
