import { UnreadBadge } from './Inbox';
import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, CalendarDays, User, Wallet, Layers, ChevronRight, X, LogOut,
    MessageSquare, Trophy, Search, HelpCircle
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';

const sections = [
    { title: 'Overview', icon: LayoutDashboard, tone: 'bg-indigo-50 text-indigo-700', links: [['/dashboard']] },
    { title: 'Sessions', icon: CalendarDays, tone: 'bg-sky-50 text-sky-700', links: [
        ['/dashboard/sessions', 'Upcoming'], ['/meetings', 'Meetings'], ['/dashboard/activity', 'History']
    ] },
    { title: 'Chat', icon: MessageSquare, tone: 'bg-violet-50 text-violet-700', links: [['/chat']] },
    { title: 'Earnings', icon: Wallet, tone: 'bg-emerald-50 text-emerald-700', mentorOnly: true, links: [
        ['/dashboard/earnings', 'Balance'], ['/dashboard/rewards', 'Rewards']
    ] },
    { title: 'My Profile', icon: User, tone: 'bg-amber-50 text-amber-700', links: [['/dashboard/profile']] }
];

const mobileLinks = [
    { title: 'Find Mentors', icon: Search, tone: 'bg-sky-50 text-sky-700', links: [['/find-mentor']] },
    { title: 'Leaderboard', icon: Trophy, tone: 'bg-amber-50 text-amber-700', links: [['/leaderboard']] },
    { title: 'Help Center', icon: HelpCircle, tone: 'bg-indigo-50 text-indigo-700', links: [['/help']] }
];

function Sidebar({ items, active, close }) {
    const navigate = useNavigate();
    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login', { replace: true });
    }

    return (
        <nav aria-label="Dashboard" className="px-3 py-6">
            <div className="flex items-center gap-2.5 px-3 mb-5">
                <Layers aria-hidden="true" size={17} className="text-indigo-600" />
                <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-slate-500">Workspace</span>
                <span className="h-px flex-1 bg-indigo-100" />
                {close && <button onClick={close} aria-label="Close menu" className="rounded-full p-2 hover:bg-indigo-100 text-slate-600"><X size={19} /></button>}
            </div>
            <div className="space-y-2">
                {(close ? [...items, ...mobileLinks] : items).map(item => {
                    const selected = active === item;
                    return <Link key={item.title} to={item.links[0][0]} onClick={close}
                        aria-current={selected ? 'location' : undefined}
                        className={'group relative isolate flex items-center gap-2.5 rounded-2xl p-2.5 text-sm transition-colors ' +
                            (selected
                                ? 'bg-gradient-to-r from-primary-800 to-primary-600 text-white font-semibold shadow-md shadow-indigo-200/80'
                                : 'text-slate-700 font-medium hover:bg-indigo-50 hover:text-indigo-800')}>
                        <span className={'grid h-9 w-9 shrink-0 place-items-center rounded-xl motion-safe:transition-transform motion-safe:group-hover:scale-105 ' +
                            (selected ? 'bg-white/20 text-white ring-1 ring-inset ring-white/20' : item.tone)}>
                            <item.icon aria-hidden="true" size={19} />
                        </span>
                        {item.title}
                        {item.title === 'Chat' ? <UnreadBadge className="ml-auto mr-1" /> :
                            selected && <ChevronRight aria-hidden="true" size={16} className="ml-auto text-indigo-100" />}
                    </Link>;
                })}
            </div>
            {close && <div className="mt-5 pt-4 border-t border-slate-200">
                <button className="flex w-full items-center gap-2.5 p-2.5 rounded-2xl text-sm font-medium text-rose-700 hover:bg-rose-50" onClick={logout}>
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50"><LogOut size={18} /></span>Logout
                </button>
            </div>}
        </nav>
    );
}

export default function DashboardLayout() {
    const menu = useRef(null);
    const { pathname } = useLocation();
    const user = JSON.parse(localStorage.getItem('user'));
    useEffect(() => {
        menu.current?.close();
        window.scrollTo(0, 0);
    }, [pathname]);

    if (!user || !localStorage.getItem('token')) {
        return <>
            <Navbar />
            <main className="container mx-auto flex-grow p-4"><Outlet /></main>
            <Footer />
        </>;
    }

    const items = sections.filter(item => !item.mentorOnly || user.role === 'mentor');
    const active = [...items, ...mobileLinks].find(item => item.links.some(([path]) => path === pathname));

    return (
        <>
            <Navbar openWorkspace={() => menu.current.showModal()} />
            <div className="flex-1 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
                <aside className="hidden lg:block border-r border-indigo-100/80 bg-gradient-to-b from-indigo-50/60 via-white to-white">
                    <div className="sticky top-[65px] max-h-[calc(100dvh-65px)] overflow-y-auto">
                        <Sidebar items={items} active={active} />
                    </div>
                </aside>
                <dialog ref={menu} aria-label="Dashboard navigation" className="m-0 h-[100dvh] max-h-none w-72 max-w-[90vw] bg-gradient-to-b from-indigo-50 via-white to-white rounded-r-3xl shadow-xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm">
                    <Sidebar items={items} active={active} close={() => menu.current.close()} />
                </dialog>
                <main className="w-full min-w-0 mx-auto max-w-6xl px-4 sm:px-8 pb-10 [overflow-wrap:anywhere]">
                    {active?.links.length > 1 && (
                        <nav aria-label={active.title} className="flex gap-5 sm:gap-8 border-b border-slate-200 pt-4">
                            {active.links.map(([to, label]) => (
                                <NavLink key={to} to={to} end
                                    className={({ isActive }) => 'border-b-2 py-3 text-sm font-semibold transition-colors ' +
                                        (isActive ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-600 hover:text-primary-700')}>
                                    {label}
                                </NavLink>
                            ))}
                        </nav>
                    )}
                    <Outlet />
                </main>
            </div>
        </>
    );
}
