import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Eye, EyeOff, GraduationCap } from 'lucide-react';

export function AuthField({ icon: Icon, label, name, children, ...props }) {
    const [visible, setVisible] = useState(false);
    const password = props.type === 'password';
    const ToggleIcon = visible ? EyeOff : Eye;

    return (
        <div>
            <div className="flex flex-wrap justify-between gap-1 mb-1.5 text-sm font-medium">
                <label htmlFor={name}>{label}</label>
                {children}
            </div>
            <div className="relative">
                <Icon aria-hidden="true" size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                {props.type === 'select' ? (
                    <select id={name} name={name} required value={props.value} onChange={props.onChange}
                        className="auth-input cursor-pointer">
                        <option value="" disabled>Select gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>
                ) : <input id={name} name={name} required className={password ? 'auth-input pr-12' : 'auth-input'}
                    {...props} type={password && visible ? 'text' : props.type} />}
                {password && (
                    <button type="button" aria-label={visible ? 'Hide password' : 'Show password'}
                        onClick={() => setVisible(!visible)}
                        className="absolute inset-y-0 right-0 px-3 rounded-lg text-slate-500 hover:text-primary-700">
                        <ToggleIcon size={18} />
                    </button>
                )}
            </div>
        </div>
    );
}

export default function AuthLayout({ role, error, state, onSubmit, children }) {
    const signup = Boolean(role);
    return (
        <div className="min-h-[calc(100svh-6.0625rem)] flex flex-col justify-center py-5 sm:py-9">
            <section className="w-full max-w-[28rem] mx-auto rounded-2xl border border-slate-200 bg-white px-5 py-7 sm:p-9 shadow-[0_8px_32px_-16px_rgba(15,23,42,0.16)]">
                <header className="text-center mb-6">
                    <span className="mx-auto mb-4 grid place-items-center w-12 h-12 rounded-2xl bg-primary-600 text-white">
                        <GraduationCap size={30} aria-hidden="true" />
                    </span>
                    <h1 className="font-bold text-[1.75rem] leading-tight tracking-tight">{signup ? 'Create your account' : 'Welcome back'}</h1>
                    <p className="mt-2 text-sm text-slate-600">{signup ? 'Choose how you want to use P2P Learn.' : 'Sign in to your P2P Learn account.'}</p>
                </header>
                {error && <p role="alert" className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl break-words">{error}</p>}
                <form onSubmit={onSubmit} className={signup ? 'space-y-4' : 'space-y-5'}>
                    {children}
                    <button type="submit" className="btn-primary w-full h-11 rounded-lg">
                        {signup ? 'Create Account' : 'Sign In'}
                    </button>
                </form>
                <p className="text-sm mt-6 pt-5 border-t border-slate-100 text-center text-slate-600">
                    {signup ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <Link state={state} to={signup ? '/login' : '/register'} className="font-semibold text-primary-700 hover:underline">
                        {signup ? 'Sign in' : 'Create account'}
                    </Link>
                </p>
            </section>
        </div>
    );
}
