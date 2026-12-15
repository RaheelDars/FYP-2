import { useState, useEffect } from 'react';
import { Award, Crown } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';


const Leaderboard = () => {
    const [mentors, setMentors] = useState([]);
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/gamification/leaderboard`);
                setMentors(res.data.filter(mentor => mentor?.user));

            } catch (err) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, []);

    const userId = JSON.parse(localStorage.getItem('user'))?.id;

    const myRank = mentors.findIndex(m => userId && m.user._id === userId) + 1;

    return (
        <section className="max-w-5xl mx-auto pb-10">
            <header className="flex items-center justify-between gap-3 py-6 sm:py-8">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Leaderboard</h1>
                    <p className="mt-2 text-sm sm:text-base text-slate-600">Top 10 mentors by lifetime XP</p>
                </div>
                <TrophyArt />
            </header>
            {error ? <p className="card" role="alert">Leaderboard unavailable. Please try again later.</p> : loading ? (
                <p className="card text-center text-slate-600" role="status">Loading rankings...</p>
            ) : !mentors.length ? (
                <p className="card text-center text-slate-600">No mentors ranked yet.</p>
            ) : (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full table-fixed text-left text-sm">
                        <caption className="sr-only">Mentors ranked by lifetime XP{myRank > 0 && ', your rank is ' + myRank}</caption>
                        <thead className="text-slate-600 bg-slate-50 border-b border-slate-200 text-xs">
                            <tr>
                                <th className="w-12 sm:w-20 py-4 font-semibold text-center">Rank</th>
                                <th className="font-semibold">Mentor</th>
                                <th className="hidden md:table-cell w-[15%] font-semibold">Level</th>
                                <th className="hidden md:table-cell w-[26%] font-semibold">Badges</th>
                                <th className="w-24 sm:w-36 lg:w-56 pr-3 sm:pr-6 text-right font-semibold">Lifetime XP</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {mentors.map((mentor, i) => (
                                <Ranking key={mentor._id} mentor={mentor} rank={i + 1} isMe={myRank === i + 1}
                                    highestXP={mentors[0].points} />
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
};

const medals = [
    'bg-amber-100 text-amber-900 ring-amber-300',
    'bg-slate-100 text-slate-700 ring-slate-300',
    'bg-orange-100 text-orange-900 ring-orange-300'
];

function Ranking({ mentor, rank, isMe, highestXP }) {
    const name = mentor.user.name || 'Mentor';
    const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
    const level = mentor.level || 'Rookie';
    const points = mentor.points ?? 0;
    const badges = mentor.badges?.map((badge, i) => (
        <span key={badge._id || i} className="inline-flex items-center gap-1 text-xs text-slate-600">
            {badge.icon ? <span aria-hidden="true">{badge.icon}</span> : <Award size={15} className="text-primary-600" />}
            {badge.name}
        </span>
    ));

    return (
        <tr className={isMe ? 'bg-primary-50' : 'hover:bg-slate-50 transition-colors duration-200'}>
            <td className="text-center tabular-nums text-slate-500">
                {rank <= 3 ? (
                    <span className={`inline-grid place-items-center w-7 h-7 rounded-full ring-1 ring-inset font-bold ${medals[rank - 1]}`}>{rank}</span>
                ) : rank}
            </td>
            <th scope="row" className="py-4 pr-2 font-normal [overflow-wrap:anywhere]">
                <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="hidden sm:grid place-items-center rounded-full w-10 h-10 shrink-0 bg-primary-50 text-primary-700 font-semibold">{initials}</span>
                    <div>
                        <div className="font-semibold text-slate-900 sm:text-base">
                            {name}
                            {rank === 1 && <Crown aria-hidden="true" size={17} className="inline ml-2 mb-1 text-amber-600 fill-amber-300" />}
                            {isMe && <span className="ml-2 text-xs text-primary-700">You</span>}
                        </div>
                        <div className="md:hidden flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs text-slate-600">
                            {level}{badges}
                        </div>
                    </div>
                </div>
            </th>
            <td className="hidden md:table-cell text-slate-600">{level}</td>
            <td className="hidden md:table-cell pr-3">
                <div className="flex flex-wrap gap-2">{badges?.length ? badges : <span className="text-slate-400">&mdash;</span>}</div>
            </td>
            <td className="pr-3 sm:pr-6">
                <div className="flex items-center justify-end gap-3">
                    <div aria-hidden="true" className="hidden lg:block h-1.5 rounded-full bg-slate-100 flex-1">
                        <div className="h-full rounded-full bg-primary-600" style={{ width: highestXP > 0 ? points / highestXP * 100 + '%' : 0 }} />
                    </div>
                    <span className="text-right font-semibold tabular-nums min-w-16">{points.toLocaleString()}</span>
                </div>
            </td>
        </tr>
    );
}

function TrophyArt() {
    return (
        <svg aria-hidden="true" viewBox="0 0 200 112" className="w-24 sm:w-44 shrink-0" fill="none">
            <ellipse cx="100" cy="101" rx="86" ry="5" fill="#e0e7ff" />
            <g stroke="#312e81" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
                <path d="M75 24H56Q56 52 86 53M125 24H144Q144 52 114 53" strokeWidth="5" />
                <path d="M95 57Q99 77 83 80H117Q101 77 105 57" fill="#fbbf24" />
                <path d="M72 15H128Q126 62 100 62Q74 62 72 15Z" fill="#fde68a" />
                <path d="M122 17Q120 53 96 59Q123 63 126 17" fill="#fbbf24" stroke="none" />
                <rect x="69" y="11" width="62" height="7" rx="3" fill="#fbbf24" />
                <path d="m100 25 4 8 9 1-7 7 2 9-8-5-8 5 2-9-7-7 9-1Z" fill="#4f46e5" stroke="none" />
                <rect x="75" y="79" width="50" height="10" rx="3" fill="#6366f1" />
                <rect x="68" y="89" width="64" height="11" rx="3" fill="#312e81" />
            </g>
            {[0,1].map(side => (
                <g key={side} transform={side ? 'translate(200 0) scale(-1 1)' : undefined}>
                    <path d="M65 94Q31 83 30 48" stroke="#4f46e5" strokeWidth="2" />
                    <path d="M31 60Q13 49 27 35Q35 44 31 60M36 73Q16 71 13 56Q28 57 36 73M43 81Q53 69 46 54Q35 62 43 81M56 91Q37 96 28 81Q42 79 56 91M60 91Q52 76 62 68Q70 79 60 91" fill="#6366f1" />
                    <path d="M46 11Q46 22 36 23Q46 24 46 35Q47 24 56 23Q47 22 46 11" fill="#fbbf24" />
                </g>
            ))}
        </svg>
    );
}

export default Leaderboard;
