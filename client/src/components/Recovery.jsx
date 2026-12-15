import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';

export default function Recovery({ setup = false }) {
    const [result, setResult] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        setBusy(true);
        setError('');
        try {
            const route = setup ? 'recovery-code' : 'reset-password';
            const { data } = await axios.post(API_URL + '/api/auth/' + route,
                Object.fromEntries(new FormData(form)),
                setup ? { headers: { 'x-auth-token': localStorage.getItem('token') } } : {});
            form.reset();
            setResult(setup ? data.code : 'Password changed. Sign in with your new password.');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not update your account. Try again.');
        } finally {
            setBusy(false);
        }
    }

    const form = <div className="space-y-4 text-sm text-slate-700">
        <p>{setup ? 'Save a one-time code before you lose access. Creating a code replaces your previous one.'
            : 'Use the code saved from your dashboard. If you have no code, contact your platform administrator.'}</p>
        {result ? <>
            <p role="status" className="break-all bg-slate-100 p-3 rounded-xl">{result}</p>
            {setup && <button className="text-primary-700" onClick={() => setResult('')}>I saved my code</button>}
        </> : <form onSubmit={submit} className="space-y-3">
            {!setup && <>
                <label className="block">Email<input className="w-full p-3 border rounded-xl" type="email" name="email" required /></label>
                <label className="block">Recovery code<input className="w-full p-3 border rounded-xl" type="password" name="code" required autoComplete="off" /></label>
            </>}
            <label className="block">{setup ? 'Current password' : 'New password (10+ characters)'}
                <input className="w-full p-3 border rounded-xl" type="password" name="password" required
                    minLength={setup ? 1 : 10} autoComplete={setup ? 'current-password' : 'new-password'} />
            </label>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <button disabled={busy} className="btn-primary w-full">{setup ? 'Generate code' : 'Reset password'}</button>
        </form>}
    </div>;

    return setup ? <details className="group mt-4 border-t border-slate-100 pt-4">
        <summary className="cursor-pointer flex items-center justify-between gap-2 text-sm text-primary-700 font-medium group-open:mb-3">Account recovery<ChevronDown size={16} className="transition-transform group-open:rotate-180" /></summary>
        {form}
    </details> : <div className="auth-panel max-w-md mx-auto space-y-5">
        <h1 className="text-2xl">Reset password</h1>
        {form}
        <Link className="inline-block text-primary-700" to="/login">Return to login</Link>
    </div>;
}
