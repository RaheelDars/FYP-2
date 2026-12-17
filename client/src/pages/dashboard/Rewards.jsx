import axios from 'axios';
import { API_URL } from '../../config';
import { Navigate, useOutletContext } from 'react-router-dom';
import { Gift, Lock } from 'lucide-react';

export default function Rewards() {
    const { user, profile, setProfile } = useOutletContext();
    if (user.role !== 'mentor') return <Navigate to="/dashboard" replace />;
    const hasEliteBadge = profile?.badges?.some(b => b.name === 'Elite Mentor');
    const handleRedeem = async (rewardType) => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`${API_URL}/api/gamification/redeem`, { rewardType }, {
                headers: { 'x-auth-token': token }
            });


            if (res.data.success) {
                setProfile(res.data.profile);
                alert(res.data.message);
            }
        } catch (err) {
            console.error('Redeem error:', err);
            alert(err.response?.data?.message || 'Failed to redeem reward');
        }
    };

    return (
        <div className="card max-w-3xl">


            <h2 className="section-heading">
                <Gift className="w-5 h-5 text-primary-600" />
                Rewards & Redemption
            </h2>
            <p className="text-slate-600 text-sm mb-4"><strong>{profile?.points || 0} XP available</strong> &middot; Earn 20 XP per hour after learner confirmation and 10 extra XP for a five-star review. Redeeming XP keeps your lifetime rank.</p>

            <div className="space-y-4">
                <div className={`p-5 rounded-2xl border transition-colors ${profile?.points >= 1000 ? 'border-primary-200 bg-primary-50/30' : 'border-slate-100 bg-slate-50/50 '}`}>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h3 className="font-semibold text-slate-800 uppercase tracking-tight">Elite Mentor Badge</h3>
                                {profile?.points >= 1000 ? (
                                    <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded font-semibold">UNLOCKED</span>
                                ) : (
                                    <span className="text-xs bg-slate-400 text-white px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                                        <Lock className="w-2 h-2" /> {1000 - (profile?.points || 0)} XP TO GO
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-slate-600">Show your Elite Mentor badge on your mentor card and the leaderboard.</p>
                        </div>
                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-2xl">
                            👑
                        </div>
                    </div>
                    <button
                        onClick={() => handleRedeem('badge')}
                        disabled={hasEliteBadge || profile?.points < 1000}
                        className={`w-full mt-4 py-2.5 rounded-xl font-semibold text-sm tracking-wide transition-all ${profile?.points >= 1000
                            ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-sm'
                            : 'bg-slate-200 text-slate-600 cursor-not-allowed'
                            }`}
                    >
                        {hasEliteBadge ? 'Badge claimed' : profile?.points >= 1000 ? 'Redeem Now' : 'Locked'}
                    </button>
                </div>

                <div className={`p-5 rounded-2xl border transition-colors ${profile?.points >= 1000 ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-100 bg-slate-50/50 '}`}>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h3 className="font-semibold text-slate-800 uppercase tracking-tight">PKR 100 Cash Payout</h3>
                                {profile?.points >= 1000 ? (
                                    <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded font-semibold">READY</span>
                                ) : (
                                    <span className="text-xs bg-slate-400 text-white px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                                        <Lock className="w-2 h-2" /> {1000 - (profile?.points || 0)} XP TO GO
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-slate-600">Trade 1000 XP points for an immediate PKR 100 balance boost.</p>
                        </div>
                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-emerald-100 flex items-center justify-center text-2xl text-emerald-600 font-bold">
                            Rs
                        </div>
                    </div>
                    <button
                        onClick={() => handleRedeem('cash')}
                        disabled={profile?.points < 1000}
                        className={`w-full mt-4 py-2.5 rounded-xl font-semibold text-sm tracking-wide transition-all ${profile?.points >= 1000
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                            : 'bg-slate-200 text-slate-600 cursor-not-allowed'
                            }`}
                    >
                        {profile?.points >= 1000 ? 'Claim PKR 100 Cash' : 'Locked'}
                    </button>
                </div>

                <div className={`p-5 rounded-2xl border transition-colors ${profile?.points >= 1500 ? 'border-accent-200 bg-accent-50/30' : 'border-slate-100 bg-slate-50/50 '}`}>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                <h3 className="font-semibold text-slate-800 uppercase tracking-tight">Premium Profile Theme</h3>
                                {profile?.points >= 1500 ? (
                                    <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded font-semibold">UNLOCKED</span>
                                ) : (
                                    <span className="text-xs bg-slate-400 text-white px-2 py-0.5 rounded font-semibold flex items-center gap-1">
                                        <Lock className="w-2 h-2" /> {1500 - (profile?.points || 0)} XP TO GO
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-slate-600">Use a dark profile header in the mentor directory.</p>
                        </div>
                        <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center text-2xl">
                            ✨
                        </div>
                    </div>
                    <button
                        onClick={() => handleRedeem('theme')}
                        disabled={profile?.premiumTheme || profile?.points < 1500}
                        className={`w-full mt-4 py-2.5 rounded-xl font-semibold text-sm tracking-wide transition-all ${profile?.points >= 1500
                            ? 'bg-accent-600 text-white hover:bg-accent-700 shadow-sm'
                            : 'bg-slate-200 text-slate-600 cursor-not-allowed'
                            }`}
                    >
                        {profile?.premiumTheme ? 'Theme active' : profile?.points >= 1500 ? 'Redeem Now' : 'Locked'}
                    </button>
                </div>
            </div>
        </div>
    );
}
