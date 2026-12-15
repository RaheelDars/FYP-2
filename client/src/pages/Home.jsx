import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Calendar, GraduationCap, MessageSquare, Search, Trophy } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';
import './home.css';

const steps = [
    [Search, 'Choose your mentor', 'Search by skill. Read student profiles and reviews to find someone who knows your subject.'],
    [Calendar, 'Pick a time', 'Choose a start and end time, then share the question you want to work through.'],
    [MessageSquare, 'Work it out together', 'Meet by video or chat. Ask follow-up questions and leave a review after your session.']
];

function MentorBoard() {
    const [mentors, setMentors] = useState(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const controller = new AbortController();
        axios.get(API_URL + '/api/gamification/leaderboard', { signal: controller.signal, timeout: 8000 })
            .then(({ data }) => setMentors(data.filter(m => m.user?.name).slice(0, 3)))
            .catch(() => { if (!controller.signal.aborted) setFailed(true); });
        return () => controller.abort();
    }, []);

    return (
        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-primary-100 shadow-sm">
            <div className="flex gap-3 items-center mb-2">
                <Trophy className="text-primary-600" size={21} />
                <h3 className="text-xl">Mentor leaderboard</h3>
            </div>
            {failed ? <p className="py-5 text-slate-600">Rankings are unavailable right now.</p> :
                !mentors ? <p className="py-5 text-slate-600">Loading rankings...</p> :
                !mentors.length ? <p className="py-5 text-slate-600">Be the first mentor on the board.</p> :
                <ol className="divide-y divide-slate-100">
                    {mentors.map((m, i) => (
                        <li className="flex items-center gap-3 py-4" key={m._id}>
                            <span className="text-sm text-slate-500">{i + 1}</span>
                            <span aria-hidden="true" className="grid place-items-center shrink-0 w-10 h-10 bg-primary-50 text-primary-700 rounded-full font-semibold">{m.user.name[0].toUpperCase()}</span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{m.user.name}</p>
                                <p className="text-xs text-slate-600">{m.level}</p>
                            </div>
                            <span className="text-primary-700 text-sm font-semibold tabular-nums">{m.points.toLocaleString()} XP</span>
                        </li>
                    ))}
                </ol>}
            <Link to="/leaderboard" className="landing-link border-t border-slate-100 pt-4 w-full">Full leaderboard <ArrowUpRight size={17} /></Link>
        </div>
    );
}

export default function Home() {
    const navigate = useNavigate();
    function searchMentors(event) {
        event.preventDefault();
        const skill = event.currentTarget.elements.skill.value.trim();
        navigate('/find-mentor' + (skill ? '?skill=' + encodeURIComponent(skill) : ''));
    }

    const signedIn = Boolean(localStorage.getItem('token'));
    return (
        <div className="peer-home">
            <section className="home-wrap home-hero">
                <div className="home-intro">
                    <p className="home-eyebrow">Peer-to-peer mentorship</p>
                    <h1>Study together.<br /><span>Go further.
                        <svg aria-hidden="true" viewBox="0 0 340 20" fill="none">
                            <path d="M4 16Q140 -4 335 10" pathLength="1" stroke="#f9bc32" strokeWidth="7" strokeLinecap="round" />
                        </svg>
                    </span></h1>
                    <p className="home-copy">Stuck on a topic? Find a student mentor and work through it together in a one-on-one session.</p>
                    <form role="search" className="mentor-search" onSubmit={searchMentors}>
                        <Search size={21} aria-hidden="true" />
                        <input type="search" name="skill" aria-label="Search mentors by skill" placeholder="Try Python, React or Math" />
                        <button type="submit" className="btn-primary">Search <ArrowRight size={17} /></button>
                    </form>
                    <div className="mt-5 flex items-center gap-2 text-sm text-slate-600">
                        {!signedIn && 'Prefer to teach?'}
                        <Link to={signedIn ? '/dashboard' : '/register?role=mentor'} className="landing-link">
                            {signedIn ? 'My dashboard' : 'Become a Mentor'} <ArrowUpRight size={16} />
                        </Link>
                    </div>
                </div>
                <img className="home-art" src="/peer-tutoring.jpg" width="1402" height="1122"
                    alt="Two students sharing a laptop and studying together" />
            </section>
            <section id="how-it-works" className="bg-indigo-50/60 border-y border-indigo-100 scroll-mt-16">
                <div className="home-wrap home-section">
                    <h2 className="home-title">How it works</h2>
                    <ol className="home-steps">
                        {steps.map(([Icon, title, text], i) => (
                            <li key={title}>
                                <div className="step-marker"><Icon size={24} /><span>0{i+1}</span></div>
                                <h3 className="text-xl sm:text-2xl mt-5">{title}</h3>
                                <p className="text-slate-600 mt-2 leading-relaxed">{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
            <section className="bg-white">
                <div className="home-wrap home-section home-mentors">
                    <div>
                        <p className="home-eyebrow">For mentors</p>
                        <h2 className="home-title">Teach the lesson you wish you&rsquo;d had.</h2>
                        <p className="home-copy">Share how you solved a tough problem. Earn XP for confirmed sessions, collect badges and build your reputation through learner reviews.</p>
                        <Link className="landing-link mt-6" to={signedIn ? '/dashboard/profile' : '/register?role=mentor'}>
                            <GraduationCap size={21} />{signedIn ? 'My profile' : 'Join as a mentor'}<ArrowRight size={17} />
                        </Link>
                    </div>
                    <MentorBoard />
                </div>
            </section>
            <section className="home-wrap home-section flex flex-wrap justify-between items-center gap-6">
                <h2 className="home-title">What are you stuck on?</h2>
                <Link className="btn-primary" to={signedIn ? '/find-mentor' : '/register'}>{signedIn ? 'Find a Mentor' : 'Get Started for Free'}<ArrowRight size={18} /></Link>
            </section>
        </div>
    );
}
