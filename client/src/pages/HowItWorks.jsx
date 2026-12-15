import CommunityGuidelines from '../components/CommunityGuidelines';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';

const guides = [
    {
        title: 'For learners',
        icon: BookOpen,
        image: '/guide-learner.jpg',
        heading: 'Get help with a topic',
        steps: [
            ['Find a mentor', 'Search for a skill like Python or maths. Compare mentor profiles, skills and reviews.'],
            ['Book a session', 'Sign in or create a learner account. Select Book, choose a date and time, and describe your question.'],
            ['Meet and learn', 'Open Meetings to join your session. Use Chat for follow-up questions and leave a review after the session.']
        ],
        action: 'Find Mentors',
        to: '/find-mentor'
    },
    {
        title: 'For mentors',
        icon: GraduationCap,
        image: '/guide-mentor.jpg',
        heading: 'Share what you know',
        steps: [
            ['Set up your profile', 'Create a mentor account. Add the skills you teach and a short introduction so learners know how you can help.'],
            ['Prepare for a session', 'Check upcoming sessions in your dashboard. Read the topic and use Chat to ask what the learner has tried.'],
            ['Teach and earn XP', 'Join the meeting and work through the problem together. Track your XP and learner feedback in your dashboard.']
        ],
        action: 'Become a Mentor',
        to: '/register?role=mentor'
    }
];

export default function HowItWorks() {
    const signedIn = Boolean(localStorage.getItem('token'));
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-9 sm:py-12">
            <header className="text-center mb-8 sm:mb-10">
                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
                    How it <span className="relative text-primary-600">works
                        <svg aria-hidden="true" viewBox="0 0 160 12" className="absolute w-full left-0 -bottom-1">
                            <path d="M3 9 Q72 -1 157 6" fill="none" stroke="#f9bc32" strokeWidth="5" strokeLinecap="round" />
                        </svg>
                    </span>
                </h1>
                <p className="mt-5 text-slate-600">Learn from another student or teach a skill in a one-on-one session.</p>
            </header>
            <div className="grid md:grid-cols-2 gap-6">
                {guides.map(({ title, icon: Icon, image, heading, steps, action, to }) => {
                    const dashboard = signedIn && to.startsWith('/register');
                    return (
                        <article key={title} className="card flex flex-col lg:p-8">
                            <header className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
                                <div>
                                    <h2 className="flex items-center gap-2 text-primary-700 text-xs uppercase tracking-widest">
                                        <Icon size={18} aria-hidden="true" />{title}
                                    </h2>
                                    <p className="font-heading font-bold text-2xl lg:text-3xl tracking-tight mt-2 leading-tight">{heading}</p>
                                </div>
                                <img src={image} alt="" className="w-1/3 h-24 lg:h-28 object-contain" />
                            </header>
                            <ol className="my-6 lg:my-7">
                                {steps.map(([label, description], i) => (
                                    <li key={label} className="flex gap-4 group">
                                        <div aria-hidden="true" className="flex flex-col items-center">
                                            <span className="grid place-items-center w-8 h-8 rounded-full bg-primary-50 text-primary-700 text-sm font-semibold ring-1 ring-inset ring-primary-100">{i + 1}</span>
                                            <span className="w-px flex-1 my-1 bg-primary-100 group-last:hidden" />
                                        </div>
                                        <div className="pb-5 group-last:pb-0">
                                            <h3 className="text-lg leading-8">{label}</h3>
                                            <p className="text-sm leading-relaxed text-slate-600">{description}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                            <Link to={dashboard ? '/dashboard' : to} className={to === '/find-mentor' ? 'btn-primary mt-auto' : 'btn-secondary mt-auto'}>
                                {dashboard ? 'My dashboard' : action} <ArrowRight size={17} />
                            </Link>
                        </article>
                    );
                })}
            </div>
            <CommunityGuidelines />
        </section>
    );
}
