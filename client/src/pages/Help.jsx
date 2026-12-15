import { guidelines } from '../components/CommunityGuidelines';
import MentorHelp from './MentorHelp';
import LearnerHelp from './LearnerHelp';
import { Link, useLocation } from 'react-router-dom';

const topics = {
    '/help': ['Help Center',
        ['How do I book?', 'Find a mentor by skill, choose Book, then enter a topic and a future time in your local time zone.'],
        ['Where is my video link?', 'Open My meetings. Both participants can join from there. Use Cancel meeting before the session starts if your plans change.'],
        ['How do I update my skills?', 'Open My Profile and select Edit Profile. Add each skill and save your changes.'],
        ['How do I reply to a learner?', 'Open Chat for direct messages. For messages about a specific booking, open Chat on its meeting card.']],
    '/guidelines': guidelines
};

export default function Help() {
    const { pathname } = useLocation();
    if (pathname === '/help' && localStorage.getItem('token')) {
        const role = JSON.parse(localStorage.getItem('user'))?.role;
        if (role === 'mentor') return <MentorHelp />;
        if (role === 'learner') return <LearnerHelp />;
    }
    const [title, ...sections] = topics[pathname] || ['Page not found', ['Check the address', 'This page is unavailable.']];
    return (
        <section className="card max-w-2xl mx-auto my-8 divide-y divide-slate-100">
            <h1 className="text-3xl pb-5">{title}</h1>
            {sections.map(([heading, text]) => <div key={heading} className="py-5">
                <h2 className="text-lg mb-1">{heading}</h2>
                <p className="text-slate-600 leading-relaxed">{text}</p>
            </div>)}
            <Link className="inline-block btn-primary" to="/">Back home
            </Link>
        </section>
    );
}
