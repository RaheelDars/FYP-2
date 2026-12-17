import { useRef, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../../config';
import { Link, Navigate, useOutletContext } from 'react-router-dom';
import {
    Wallet, ArrowUpRight, TrendingUp, Clock, CreditCard, Landmark, Building,
    CheckCircle, XCircle, Loader2, History, ChevronRight, X, Award
} from 'lucide-react';

const currency = new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', currencyDisplay: 'code' });
const money = amount => currency.format(amount ?? 0);
const methods = {
    paypal: {
        label: 'PayPal', icon: CreditCard, color: 'bg-blue-50 text-blue-700',
        fields: [['paypalEmail', 'PayPal email', 'name@example.com']]
    },
    bank: {
        label: 'Bank transfer', icon: Landmark, color: 'bg-indigo-50 text-indigo-700',
        fields: [['accountName', 'Account holder', 'Full name'], ['accountNumber', 'Account number', 'Account number'], ['ifsc', 'IFSC / BIC code', 'Bank code']]
    },
    b2c: {
        label: 'B2C', icon: Building, color: 'bg-teal-50 text-teal-700',
        fields: [['businessId', 'Business or merchant ID', 'Merchant ID']]
    }
};
const statuses = {
    pending: [Clock, 'Pending', 'bg-amber-50 text-amber-800'],
    completed: [CheckCircle, 'Completed', 'bg-emerald-50 text-emerald-800'],
    rejected: [XCircle, 'Rejected', 'bg-rose-50 text-rose-700']
};

function WithdrawalHistory({ withdrawals }) {
    return <section className="card min-w-0">
        <div className="flex items-center gap-3">
            <History size={20} className="text-indigo-600"/>
            <h2 className="text-xl">Recent withdrawals</h2>
        </div>
        {!withdrawals.length ? <div className="py-10 text-center border-t mt-5 border-slate-100">
            <div className="mx-auto mb-5 relative grid place-items-center w-16 h-16 bg-indigo-50 rounded-full text-indigo-600">
                <CreditCard size={30}/>
                <Clock size={24} className="absolute -right-1 bottom-0 bg-white rounded-full p-1 shadow-sm"/>
            </div>
            <h3 className="text-lg">No withdrawals yet</h3>
            <p className="mx-auto max-w-xs mt-1 text-sm leading-6 text-slate-500">Your requests and their status will appear here once you make a withdrawal.</p>
        </div> : <>
            <p className="mt-2 mb-5 text-sm text-slate-500">Showing up to five recent requests.</p>
            <ul className="divide-y divide-slate-100 border-t border-slate-100">
                {withdrawals.map(pay => {
                    const method = methods[pay.method];
                    const [Icon, label, color] = statuses[pay.status];
                    return <li key={pay._id} className="flex items-center gap-3 py-4 last:pb-0">
                        <span className={'hidden sm:grid place-items-center w-11 h-11 rounded-xl ' + method.color}><method.icon size={21}/></span>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm">{method.label}</p>
                            <time className="text-xs text-slate-500" dateTime={pay.requestedAt}>
                                {new Date(pay.requestedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </time>
                        </div>
                        <div className="flex flex-col-reverse sm:flex-row sm:items-center items-end gap-1 sm:gap-4">
                            <span className={'inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-2.5 py-1 ' + color}><Icon size={14}/>{label}</span>
                            <strong className="sm:min-w-[6rem] text-right tabular-nums">{pay.currency === 'PKR' ? money(pay.amount) : 'USD ' + pay.amount.toFixed(2)}</strong>
                        </div>
                    </li>;
                })}
            </ul>
        </>}
    </section>;
}

function WithdrawDialog({ balance, onSuccess, dialog }) {
    const [amount, setAmount] = useState('');
    const [method, setMethod] = useState('paypal');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const input = 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500';

    async function submit(event) {
        event.preventDefault();
        if (busy) return;
        const fields = new FormData(event.currentTarget);
        const details = Object.fromEntries(methods[method].fields.map(([key]) => [key, fields.get(key).trim()]));
        if (Object.values(details).some(value => !value)) return setError('Complete all payment details.');
        setBusy(true);
        setError('');
        try {
            const { data } = await axios.post(API_URL + '/api/profile/withdraw', {
                amount: Number(amount), currency: 'PKR', method, details
            }, { headers: { 'x-auth-token': localStorage.getItem('token') } });
            if (!data.success) throw new Error();
            onSuccess(data);
            dialog.current.close();
        } catch (err) {
            setError(err.response?.data?.message || 'Request not confirmed. Check your withdrawal history before trying again.');
        } finally {
            setBusy(false);
        }
    }

    return <dialog ref={dialog} aria-labelledby="withdraw-heading"
        onCancel={event => { if (busy) event.preventDefault(); }}
        onClose={event => {
            event.currentTarget.querySelector('form').reset();
            setMethod('paypal');
            setAmount('');
            setError('');
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl shadow-2xl max-h-[90dvh] backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm">
        <header className="welcome-panel rounded-none p-5 sm:p-6 flex-nowrap">
            <div>
                <h2 id="withdraw-heading" className="text-xl">Withdraw earnings</h2>
                <p className="text-sm text-indigo-100 mt-1">{money(balance)} available</p>
            </div>
            <button disabled={busy} aria-label="Close" className="rounded-full bg-white/15 hover:bg-white/25 p-2" onClick={() => dialog.current.close()}><X size={18}/></button>
        </header>
        <form onSubmit={submit} className="p-5 sm:p-6 space-y-5">
            <fieldset disabled={busy} className="space-y-5 min-w-0">
                <div>
                    <div className="flex justify-between mb-2 text-sm font-semibold">
                        <label htmlFor="amount">Amount (PKR)</label>
                        <button type="button" className="text-indigo-700 hover:underline" onClick={() => setAmount(balance.toFixed(2))}>Use full balance</button>
                    </div>
                    <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-semibold">PKR</span>
                        <input id="amount" type="number" min="0.01" step="0.01" max={balance} required inputMode="decimal"
                            className={input + ' !pl-16 !text-lg font-semibold'} value={amount} placeholder="0.00" onChange={e => setAmount(e.target.value)}/>
                    </div>
                    {Number(amount) > 0 && Number(amount) <= balance && <p className="mt-2 text-xs text-slate-600">Remaining balance {money(balance - Number(amount))}</p>}
                </div>
                <div>
                    <p className="text-sm font-semibold mb-2">Payout method</p>
                    <div className="grid grid-cols-3 gap-2">
                        {Object.entries(methods).map(([key, { label, icon: Icon }]) =>
                            <button key={key} type="button" aria-pressed={method === key} onClick={() => { setMethod(key); setError(''); }}
                                className="flex flex-col items-center justify-center gap-2 border rounded-xl px-1 py-3 text-xs font-semibold text-slate-600 aria-pressed:text-indigo-700 aria-pressed:border-indigo-500 aria-pressed:bg-indigo-50">
                                <Icon size={20}/>{label}
                            </button>)}
                    </div>
                </div>
                {methods[method].fields.map(([key, label, placeholder]) => <label key={key} className="block text-sm font-medium">
                    {label}
                    <input className={input + ' mt-1.5 font-normal'} name={key} required placeholder={placeholder} type={key === 'paypalEmail' ? 'email' : 'text'}/>
                </label>)}
            </fieldset>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
                {busy ? <Loader2 className="animate-spin" size={18}/> : <ArrowUpRight size={18}/>}
                {busy ? 'Submitting…' : 'Submit withdrawal request'}
            </button>
        </form>
    </dialog>;
}

export default function Earnings() {
    const { user, profile, setProfile, withdrawals, setWithdrawals } = useOutletContext();
    const dialog = useRef(null);
    const [notice, setNotice] = useState('');
    if (user.role !== 'mentor') return <Navigate to="/dashboard" replace />;
    const balance = profile?.availableBalance ?? 0;
    const points = profile?.points ?? 0;
    const ready = points >= 1000;

    function recordRequest({ profile: updated, withdrawal }) {
        setProfile(updated);
        setWithdrawals(list => [withdrawal, ...list].slice(0, 5));
        setNotice('Withdrawal request submitted for ' + money(withdrawal.amount) + '.');
    }

    return <div className="space-y-5">
        <h1 className="text-2xl sm:text-3xl flex items-center gap-3">
            <Wallet className="rounded-xl p-2 bg-indigo-100 text-indigo-700" size={40}/>Earnings
        </h1>
        <section aria-label="Earnings summary" className="welcome-panel rounded-3xl shadow-lg shadow-indigo-200/50">
            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
                    <div>
                        <h2 className="text-indigo-100 font-medium text-sm tracking-normal">Available balance</h2>
                        <p className="font-heading mt-2 text-4xl sm:text-5xl tracking-tight font-semibold tabular-nums">{money(balance)}</p>
                    </div>
                    <div className="sm:border-l sm:border-white/25 sm:pl-9">
                        <h2 className="flex items-center gap-2 text-indigo-100 text-sm font-medium tracking-normal"><TrendingUp size={17}/>Total earnings</h2>
                        <p className="font-heading mt-2 text-2xl sm:text-3xl font-semibold tabular-nums">{money(profile?.totalEarnings)}</p>
                    </div>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button disabled={balance < 0.01} onClick={() => { setNotice(''); dialog.current.showModal(); }}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-800 shadow-sm enabled:hover:bg-indigo-50 disabled:opacity-70 focus-visible:outline-white">
                        Withdraw funds <ArrowUpRight size={18}/>
                    </button>
                    {balance < 0.01 && <p className="text-sm text-indigo-100">No funds available to withdraw.</p>}
                </div>
            </div>
            <img src="/earnings-wallet.svg" alt="" width="300" height="210" className="hidden md:block w-[25%] max-w-[16rem]"/>
        </section>
        {notice && <div role="status" className="flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-900">
            <CheckCircle size={19}/>{notice}
            <button aria-label="Dismiss" className="ml-auto p-1" onClick={() => setNotice('')}><X size={16}/></button>
        </div>}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(16rem,1fr)] items-start">
            <WithdrawalHistory withdrawals={withdrawals}/>
            <section className="card">
                <div className="flex items-center gap-3">
                    <Award size={21} className="text-indigo-600"/><h2 className="text-xl">Cash reward</h2>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">Redeem 1,000 XP to add <strong className="text-slate-900">PKR 100</strong> to your available balance.</p>
                <div className="flex items-center justify-between mt-5 mb-2 text-sm">
                    <strong className="text-indigo-700">{points.toLocaleString('en-US')} XP</strong>
                    <span className="text-slate-500">1,000 XP</span>
                </div>
                <div role="progressbar" aria-label="Cash reward progress" aria-valuemin={0} aria-valuemax={1000} aria-valuenow={Math.min(points, 1000)}
                    className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-400" style={{ width: Math.min(100, points / 10) + '%' }}/>
                </div>
                <p className="mt-3 mb-5 text-sm text-slate-600">{ready ? 'Ready to redeem' : (1000 - points).toLocaleString('en-US') + ' XP to go'}</p>
                <Link to="/dashboard/rewards" className="btn-secondary w-full">{ready ? 'Redeem in Rewards' : 'View rewards'}<ChevronRight size={17}/></Link>
            </section>
        </div>
        <WithdrawDialog balance={balance} dialog={dialog} onSuccess={recordRequest}/>
    </div>;
}
