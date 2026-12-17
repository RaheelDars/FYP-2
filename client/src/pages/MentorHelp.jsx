import { GraduationCap, Video, Trophy, Wallet, User } from 'lucide-react';
import HelpResources from '../components/HelpResources';

const shortcuts = [
    [User, 'My Profile', '/dashboard/profile'],
    [Video, 'My meetings', '/meetings'],
    [Trophy, 'Rewards', '/dashboard/rewards'],
    [Wallet, 'Earnings', '/dashboard/earnings']
];

const questions = [
    {
        title: 'How can learners find me by skill?',
        answer: 'Open My Profile and select Edit Profile. Add each skill you teach and press Enter after each one. In your bio, describe a topic you can help with and what a learner can expect from a session. Select Save Profile.',
        action: 'Update my profile', to: '/dashboard/profile'
    },
    {
        title: 'Where can I see what a learner wants to cover?',
        answer: 'Open Upcoming and pick a date on the calendar. Select Details on the session card to review the topic and time. Use Chat on that card to ask the learner what they have tried so far.',
        action: 'View upcoming sessions', to: '/dashboard/sessions'
    },
    {
        title: 'How do I reply to a learner?',
        answer: 'Open Chat and select the learner to reply to a direct message. For questions about a specific booking, use Chat on its meeting card so the discussion stays with the session.',
        action: 'Open chat', to: '/chat'
    },
    {
        title: 'How do I start a video session?',
        answer: 'Open My meetings, find the session and select Join Meet. If the booking is missing, select All, clear any search and date filters, then press Refresh.',
        action: 'Open my meetings', to: '/meetings'
    },
    {
        title: 'Can I change the time or cancel a session?',
        answer: 'Message the learner first to agree on a new time. Before the session starts, select Reschedule in My meetings, update the schedule and select Save changes. To cancel instead, select Cancel meeting and confirm. The change applies to both calendars.',
        action: 'Manage meetings', to: '/meetings'
    },
    {
        title: 'I marked a session completed. Why is my XP still pending?',
        answer: 'After the session ends, select Mark completed in My meetings. If you see Waiting for learner confirmation, the learner still needs to confirm completion. Once confirmed, you earn 20 XP per hour of session time and an extra 10 XP for a five-star rating.',
        action: 'Check session status', to: '/meetings'
    },
    {
        title: 'Where can I see ratings from past sessions?',
        answer: 'Open Session history and select Completed. Search by topic or date to find a session. If the learner left a rating, it appears on the session card. Ratings are optional.',
        action: 'View session history', to: '/dashboard/activity'
    },
    {
        title: 'Will redeeming a reward lower my leaderboard rank?',
        answer: 'The leaderboard uses lifetime XP. Redeeming a badge, profile theme or balance reward uses your available XP and keeps your lifetime total intact. Open Rewards to see what you can claim.',
        action: 'Explore rewards', to: '/dashboard/rewards'
    },
    {
        title: 'How do I request and track a payout?',
        answer: 'Open Earnings and check your balance. Select Withdraw funds, enter the amount in PKR, choose a payout method and fill in the required details. Select Submit withdrawal request. You can check the status under Recent withdrawals.',
        action: 'View earnings', to: '/dashboard/earnings'
    }
];

export default function MentorHelp() {
    return (
        <section className="max-w-5xl mx-auto pt-6 sm:pt-8">
            <header className="card grid grid-cols-[1fr_26%] items-center gap-x-3 sm:gap-x-6 lg:px-9 lg:py-8">
                <div>
                    <p className="flex items-center gap-2 text-primary-700 text-xs font-semibold uppercase tracking-widest">
                        <GraduationCap size={19} /> Mentor Help Center
                    </p>
                    <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold">
                        How can we <span className="text-primary-600">help?</span>
                    </h1>
                </div>
                <img src="/help-guide.jpg" alt="" width="576" height="384"
                    className="w-full max-w-56 justify-self-end sm:row-span-2" />
                <p className="mt-3 text-slate-600 col-span-2 sm:col-span-1">
                    Get help preparing for sessions, earning XP and tracking payouts.
                </p>
            </header>
            <HelpResources audience="Mentor" shortcuts={shortcuts} questions={questions} />
        </section>
    );
}
