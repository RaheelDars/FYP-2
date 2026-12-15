import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import CommunityGuidelines from './CommunityGuidelines';

export default function HelpResources({ audience, shortcuts, questions }) {
    return (
        <>
            <nav aria-label={audience + " shortcuts"} className="grid grid-cols-2 xl:grid-cols-4 gap-3 mt-4">
                {shortcuts.map(([Icon, label, to]) => (
                    <Link key={to} to={to} className="group flex items-center gap-2 sm:gap-3 p-3 sm:p-4 rounded-xl border border-slate-200 bg-white hover:border-primary-300 hover:text-primary-700 transition-colors duration-200 text-sm font-semibold">
                        <Icon className="text-primary-600" size={19} />
                        {label}
                        <ArrowRight size={16} className="hidden sm:block ml-auto text-slate-500 group-hover:text-primary-700" />
                    </Link>
                ))}
            </nav>

            <h2 className="text-xl sm:text-2xl mt-8 mb-4">Frequently asked questions</h2>
            <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 shadow-sm">
                {questions.map(({ title, answer, action, to }) => (
                    <details key={title} className="group px-4 sm:px-6">
                        <summary className="cursor-pointer list-none flex items-center justify-between gap-4 py-5 text-sm sm:text-base font-semibold hover:text-primary-700 group-open:text-primary-700 [&::-webkit-details-marker]:hidden">
                            {title}
                            <ChevronDown size={18} className="text-slate-500 group-open:rotate-180 motion-safe:transition-transform duration-200" />
                        </summary>
                        <p className="max-w-3xl leading-relaxed text-slate-600 text-sm">{answer}</p>
                        <Link className="inline-flex items-center gap-2 mt-3 mb-5 text-sm font-semibold text-primary-700 hover:underline" to={to}>
                            {action} <ArrowRight size={15} />
                        </Link>
                    </details>
                ))}
            </div>
            <CommunityGuidelines />
            <div className="flex flex-wrap justify-between gap-4 mt-6 text-sm text-primary-700 font-semibold">
                <Link to="/" className="hover:underline">Back home</Link>
            </div>
        </>
    );
}
