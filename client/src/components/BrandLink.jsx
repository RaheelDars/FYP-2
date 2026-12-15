import { Link } from 'react-router-dom';

export default function BrandLink({ dark = false }) {
    return (
        <Link to="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight font-heading">
            <svg aria-hidden="true" viewBox="0 0 44 40" className="w-10 h-10">
                <path fill={dark ? "#a5b4fc" : "#312e81"} d="M1 13q11 0 21 8 10-8 21-8v20q-11 0-21 6Q12 33 1 33Z" />
                <path fill="#4f46e5" stroke="white" strokeWidth="2" strokeLinejoin="round"
                    d="M5 6q10 1 17 9v19Q15 27 5 27Zm34 0q-10 1-17 9v19q7-7 17-7Z" />
                <path fill="#fbbf24" d="M22 0q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7Z" />
            </svg>
            <span className={dark ? "whitespace-nowrap text-white" : "whitespace-nowrap text-slate-900"}>P2P <span className={dark ? "text-indigo-300" : "text-primary-600"}>Learn</span></span>
        </Link>
    );
}
