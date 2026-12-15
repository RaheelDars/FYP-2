import { useState, useEffect } from 'react';
import { Award, Calendar, GraduationCap, MessageCircle, Search, SlidersHorizontal, Star, Trophy } from 'lucide-react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { API_URL } from '../config';
import { displayName } from '../displayName';

const FindMentor = () => {
    const [mentors, setMentors] = useState([]);
    const [params] = useSearchParams();
    const initialSkill = params.get('skill') || '';
    const [skill, setSkill] = useState(initialSkill);
    const [gender, setGender] = useState('any');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const fetchMentors = async (targetSkill = skill, targetGender = gender) => {
        setLoading(true);
        setError(false);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${API_URL}/api/matching/find?skill=${encodeURIComponent(targetSkill)}&gender=${encodeURIComponent(targetGender)}`, {
                headers: token ? { 'x-auth-token': token } : {}
            });

            setMentors(res.data);
        } catch (err) {
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setSkill(initialSkill);
        setGender('any');
        fetchMentors(initialSkill, 'any');
    }, [initialSkill]);

    const onSubmit = (e) => {
        e.preventDefault();
        fetchMentors(skill, gender);
    };

    const handleGenderChange = (e) => {
        const newGender = e.target.value;
        setGender(newGender);
        fetchMentors(skill, newGender);
    };

    const currentUser = JSON.parse(localStorage.getItem('user'));

    const filtered = initialSkill || skill || gender !== 'any';

    return (
        <div className="max-w-6xl mx-auto py-4 sm:py-7">
            <header className="flex items-center justify-between gap-6 bg-transparent p-5 sm:p-6 lg:px-10 lg:py-7">
                <div className="flex-1 min-w-0">
                    <p className="flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-primary-700">
                        <GraduationCap size={19} /> Peer mentoring
                    </p>
                    <h1 className="text-4xl sm:text-5xl font-bold mt-3">Find your <span className="text-primary-600">mentor</span></h1>
                    <p className="mt-3 text-slate-600">Search by skill, compare mentors and book a one-on-one session.</p>
                    <form role="search" onSubmit={onSubmit} className="grid grid-cols-2 sm:flex gap-2 mt-6">
                        <label className="flex items-center px-3 gap-2 col-span-2 flex-1 min-w-0 h-12 rounded-xl border border-slate-300 focus-within:ring-2 focus-within:ring-primary-500">
                            <Search size={19} className="text-slate-500" />
                            <input type="search" aria-label="Search by skill" placeholder="Try React, Python or Math"
                                value={skill} onChange={e => setSkill(e.target.value)}
                                className="w-full bg-transparent outline-none text-sm" />
                        </label>
                        <label className="flex items-center justify-center gap-2 px-2 rounded-xl border border-slate-300 focus-within:border-transparent focus-within:bg-slate-100 text-sm text-slate-700">
                            <SlidersHorizontal size={16} />
                            <select aria-label="Gender" value={gender} onChange={handleGenderChange} className="bg-transparent cursor-pointer h-11 border-0 focus:outline-none focus:ring-0 focus:shadow-none">
                                <option value="any">All genders</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                            </select>
                        </label>
                        <button type="submit" className="btn-primary">Search</button>
                    </form>
                </div>
                <img src="/mentor-search.jpg" alt="" width="768" height="512" className="hidden lg:block w-1/4 mix-blend-multiply" />
            </header>

            <div className="flex items-center justify-between gap-2 mt-8 mb-4">
                <h2 className="text-xl font-semibold flex items-center gap-3" aria-live="polite">
                    Mentors
                    {!loading && !error && <span className="bg-primary-100 text-primary-800 rounded-full px-2.5 py-0.5 text-sm">{mentors.length}</span>}
                </h2>
            </div>
            {error ? <button className="btn-secondary" onClick={() => fetchMentors()}>Could not load mentors. Retry</button> : loading ? (
                <p role="status" className="py-14 text-center text-slate-600">Loading mentors...</p>
            ) : mentors.length ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[...mentors].sort((a, b) => (b.points || 0) - (a.points || 0)).map((mentor, index) => (
                        <MentorCard key={mentor._id} mentor={mentor} rank={index + 1}
                            isMe={currentUser && mentor.user?._id === currentUser.id} />
                    ))}
                </div>
            ) : (
                <div className="card text-center">
                    <Search className="mx-auto text-primary-600 mb-3" />
                    <p className="font-semibold">No mentors found</p>
                    {filtered && <button type="button" className="btn-secondary mt-4" onClick={() => {
                        setSkill('');
                        setGender('any');
                        fetchMentors('', 'any');
                    }}>Clear filters</button>}
                </div>
            )}
        </div>
    );
};

function MentorCard({ mentor, rank, isMe }) {
    const { user, skills = [], reviewCount = 0 } = mentor;
    const name = displayName(user?.name) || 'Mentor';
    const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
    const level = mentor.badges?.some(b => b.name === 'Elite Mentor') ? 'Elite Mentor' : mentor.level || 'Rookie';
    const [expanded, setExpanded] = useState(false);

    return (
        <article className="interactive-card flex flex-col gap-4 min-w-0 [overflow-wrap:anywhere]">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-primary-700"><Award size={17} />{level}</span>
                {rank <= 3 && <span className="flex items-center gap-1 text-slate-600"><Trophy size={15} />Rank #{rank}</span>}
            </div>
            <div className={`flex items-center gap-3 ${mentor.premiumTheme ? 'rounded-xl bg-slate-900 p-3 text-white' : ''}`}>
                <span aria-hidden="true" className="grid place-items-center shrink-0 w-14 h-14 rounded-full bg-primary-50 text-primary-700 text-xl font-semibold">{initials}</span>
                <div>
                    <h3 className="font-bold text-xl">{name}{isMe && ' (You)'}</h3>
                    <p className={mentor.premiumTheme ? 'text-sm text-slate-200' : 'text-sm text-slate-600'}>{mentor.university}</p>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                    <Star size={16} className="text-amber-600 fill-amber-400" />
                    {reviewCount ? <><strong className="text-slate-900">{mentor.rating.toFixed(1)}</strong> ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})</> : 'No reviews yet'}
                </span>
                <span className="border-l pl-2">{mentor.points || 0} XP</span>
                {user?.gender && <span className="border-l pl-2 capitalize">{user.gender}</span>}
            </div>
            {mentor.bio && <p className="text-sm leading-relaxed text-slate-600 line-clamp-3">{mentor.bio}</p>}
            {!!skills.length && <div className="flex flex-wrap gap-2">
                {skills.slice(0, expanded ? skills.length : 4).map((item, i) => (
                    <span key={i} className="rounded-lg bg-primary-50 text-primary-800 px-3 py-1.5 text-xs font-medium">{item}</span>
                ))}
                {skills.length > 4 && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}
                    className="text-xs font-semibold text-primary-700">{expanded ? 'Show less' : '+' + (skills.length - 4) + ' more'}</button>}
            </div>}
            <div className="mt-auto flex gap-3 pt-4 border-t border-slate-100">
                {isMe ? <Link to="/dashboard/profile" className="btn-secondary flex-1">Edit</Link> : <>
                    <Link to={`/chat?peer=${user._id}&name=${encodeURIComponent(name)}`} className="btn-secondary flex-1 px-2">
                        <MessageCircle size={17} /> Chat
                    </Link>
                    <Link to={`/book/${mentor._id}`} className="btn-primary flex-1 px-2">
                        <Calendar size={17} /> Book
                    </Link>
                </>}
            </div>
        </article>
    );
}

export default FindMentor;
