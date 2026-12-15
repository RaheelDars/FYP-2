import { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../../config';
import { Navigate, useOutletContext } from 'react-router-dom';
import { Award, Clock, X, CreditCard, DollarSign } from 'lucide-react';

export default function Earnings() {
    const { user, profile, setProfile, withdrawals, setWithdrawals } = useOutletContext();
    const [showWithdrawModal, setShowWithdrawModal] = useState(false);
    const [withdrawMethod, setWithdrawMethod] = useState('paypal');
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [withdrawDetails, setWithdrawDetails] = useState({
        paypalEmail: '',
        accountName: '',
        accountNumber: '',
        bankName: '',
        ifsc: '',
        businessId: ''
    });
    if (user.role !== 'mentor') return <Navigate to="/dashboard" replace />;
    const handleWithdraw = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`${API_URL}/api/profile/withdraw`, {
                amount: parseFloat(withdrawAmount),
                method: withdrawMethod,
                details: withdrawDetails
            }, {
                headers: { 'x-auth-token': token }
            });


            if (res.data.success) {
                setProfile(res.data.profile);
                setWithdrawals(list => [res.data.withdrawal, ...list].slice(0, 5));
                setShowWithdrawModal(false);
                setWithdrawAmount('');
                alert(res.data.message);
            }
        } catch (err) {
            console.error('Withdraw error:', err);
            alert(err.response?.data?.message || 'Failed to submit withdrawal request');
        }
    };

    return (
        <div className="max-w-3xl">
            <div className="card">
                <h2 className="section-heading">
                    <Award className="w-5 h-5 text-emerald-600" />
                    Earnings
                </h2>

                <p className="mb-4 text-sm text-slate-600">Total earnings <strong className="text-slate-900">${(profile?.totalEarnings || 0).toFixed(2)}</strong></p>
                <div className="bg-emerald-50 rounded-xl p-4 mb-6 flex flex-wrap gap-4 justify-between items-center border border-emerald-100">
                    <div>
                        <p className="text-emerald-800 text-xs font-bold uppercase tracking-wider">Available Balance</p>
                        <p className="text-2xl font-semibold text-emerald-900">${(profile?.availableBalance || 0).toFixed(2)}</p>
                    </div>
                    <button
                        disabled={!profile?.availableBalance}
                        onClick={() => setShowWithdrawModal(true)}
                        className="disabled:opacity-50 disabled:cursor-not-allowed bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-700 transition shadow-md"
                    >
                        Withdraw Now
                    </button>
                </div>

                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-700 tracking-wide flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Recent withdrawals
                    </h3>

                    {!withdrawals.length && <p className="text-sm text-slate-500">No withdrawals requested.</p>}
                    {withdrawals.map(pay => (
                        <div key={pay._id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-white">
                            <div>
                                <p className="font-bold text-slate-800">{new Date(pay.requestedAt).toLocaleDateString()}</p>
                                <p className="text-xs text-slate-500 font-medium">{pay.method.toUpperCase()}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-semibold text-slate-900">${pay.amount.toFixed(2)}</p>
                                <span className="text-xs font-bold text-slate-700 uppercase bg-slate-100 px-2 py-0.5 rounded">{pay.status}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {/* Withdrawal Modal */}
            {showWithdrawModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl max-h-[90dvh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                        {/* Modal Header */}
                        <div className="bg-emerald-600 p-6 text-white flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <CreditCard className="w-6 h-6" />
                                <h3 className="text-xl font-bold">Withdraw Earnings</h3>
                            </div>
                            <button onClick={() => setShowWithdrawModal(false)} className="bg-white/20 p-2 rounded-full hover:bg-white/30 truncate transition">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleWithdraw} className="p-8 space-y-6">
                            {/* Amount Input */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Withdraw Amount ($)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold">$</span>
                                    <input
                                        type="number"
                                        required
                                        step="0.01" min="0.01"
                                        max={profile?.availableBalance}
                                        value={withdrawAmount}
                                        onChange={(e) => setWithdrawAmount(e.target.value)}
                                        className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition font-bold"
                                        placeholder="0.00"
                                    />
                                </div>
                                <p className="text-xs text-slate-500 mt-2 font-medium">Max available: <span className="text-emerald-600 font-bold">${(profile?.availableBalance || 0).toFixed(2)}</span></p>
                            </div>

                            {/* Method Selector */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">Select Payment Method</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {['paypal', 'bank', 'b2c'].map((m) => (
                                        <button
                                            key={m}
                                            type="button"
                                            onClick={() => setWithdrawMethod(m)}
                                            className={`py-3 rounded-xl border transition-colors font-bold text-xs uppercase ${withdrawMethod === m
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                                                }`}
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Dynamic Method Details */}
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                                {withdrawMethod === 'paypal' && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 tracking-wide mb-1.5">PayPal Email Address</label>
                                        <input
                                            type="email"
                                            required
                                            value={withdrawDetails.paypalEmail}
                                            onChange={(e) => setWithdrawDetails({ ...withdrawDetails, paypalEmail: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition text-sm"
                                            placeholder="your-email@paypal.com"
                                        />
                                    </div>
                                )}

                                {withdrawMethod === 'bank' && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <label className="block text-xs font-semibold text-slate-600 tracking-wide mb-1.5">Account Holder Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={withdrawDetails.accountName}
                                                onChange={(e) => setWithdrawDetails({ ...withdrawDetails, accountName: e.target.value })}
                                                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition text-sm"
                                                placeholder="Full Name"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 tracking-wide mb-1.5">Account Number</label>
                                            <input
                                                type="text"
                                                required
                                                value={withdrawDetails.accountNumber}
                                                onChange={(e) => setWithdrawDetails({ ...withdrawDetails, accountNumber: e.target.value })}
                                                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition text-sm"
                                                placeholder="Numbers only"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 tracking-wide mb-1.5">IFSC / BIC Code</label>
                                            <input
                                                type="text"
                                                required
                                                value={withdrawDetails.ifsc}
                                                onChange={(e) => setWithdrawDetails({ ...withdrawDetails, ifsc: e.target.value })}
                                                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition text-sm"
                                                placeholder="IFSC000123"
                                            />
                                        </div>
                                    </div>
                                )}

                                {withdrawMethod === 'b2c' && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 tracking-wide mb-1.5">Business / Merchant ID</label>
                                        <input
                                            type="text"
                                            required
                                            value={withdrawDetails.businessId}
                                            onChange={(e) => setWithdrawDetails({ ...withdrawDetails, businessId: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition text-sm"
                                            placeholder="Enter Merchant ID"
                                        />
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-semibold tracking-wide hover:bg-emerald-700 transition shadow-xl flex items-center justify-center gap-2"
                            >
                                <DollarSign className="w-5 h-5" />
                                Submit Payout Request
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
