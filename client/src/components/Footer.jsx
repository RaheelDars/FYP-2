import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import BrandLink from './BrandLink';

const groups = [
    ['Explore', [
        ['Find Mentors', '/find-mentor'],
        ['How it works', '/how-it-works'],
        ['Become a Mentor', '/register?role=mentor'],
        ['Leaderboard', '/leaderboard']
    ]],
    ['Workspace', [
        ['Dashboard', '/dashboard'],
        ['My meetings', '/meetings'],
        ['Open chat', '/chat']
    ]],
    ['Resources', [
        ['Help Center', '/help'],
        ['Community', '/chat?room=General'],
        ['Guidelines', '/guidelines']
    ]]
];

export default function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-300 text-sm">
            <div className="home-wrap">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-x-5 gap-y-7 py-9 sm:py-12">
                    <div className="col-span-full lg:col-span-1">
                        <BrandLink dark />
                        <p className="max-w-72 mt-3 leading-6">
                            Learn from a fellow student or share what you know in a one-on-one session.
                        </p>
                        <svg aria-hidden="true" viewBox="0 0 230 60" className="hidden lg:block w-52 mt-4" fill="none">
                            <path d="M3 30C36 68 112 50 90 22S41 73 171 25" stroke="#a5b4fc" strokeWidth="1.6" strokeDasharray="5 6" strokeLinecap="round" />
                            <path fill="#c7d2fe" d="m174 20 49-16-24 39-6-14Z" />
                            <path fill="#818cf8" d="m188 26 35-22-30 25-7 9Z" />
                            <path fill="#fbbf24" d="M144 5q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8M36 13q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6" />
                        </svg>
                    </div>
                    {groups.map(([title, links]) => (
                        <div key={title} className="last:col-span-full sm:last:col-span-1">
                            <h2 className="text-base text-white mb-2">{title}</h2>
                            <ul className={title === 'Resources' ? 'flex flex-wrap gap-x-5 sm:block' : ''}>
                                {links.map(([label, to]) => (
                                    <li key={to}>
                                        <Link to={to} className="inline-flex items-center min-h-10 hover:text-white hover:underline underline-offset-4 decoration-indigo-400 focus-visible:outline-indigo-300">
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="border-t border-slate-700 flex flex-wrap items-center justify-between gap-3 py-5">
                    <p className="text-xs sm:text-sm">&copy; {new Date().getFullYear()} P2P Learn. All rights reserved.</p>
                    <button type="button" className="group inline-flex items-center gap-2 font-medium text-white focus-visible:outline-indigo-300"
                        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
                        Back to top
                        <span className="grid place-items-center w-9 h-9 rounded-full border border-slate-600 group-hover:border-indigo-300 transition-colors">
                            <ArrowUp size={16} className="motion-safe:group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                    </button>
                </div>
            </div>
        </footer>
    );
}
