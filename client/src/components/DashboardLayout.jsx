import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Calendar, User, CreditCard, X, LogOut,
    MessageSquare, Trophy, Search, HelpCircle
} from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';

const sections = [
    { title: 'Overview', icon: LayoutDashboard, links: [['/dashboard']] },
    { title: 'Sessions', icon: Calendar, links: [
        ['/dashboard/sessions', 'Upcoming'], ['/meetings', 'Meetings'], ['/dashboard/activity', 'History']
    ] },
    { title: 'Chat', icon: MessageSquare, links: [['/chat']] },
    { title: 'Earnings', icon: CreditCard, mentorOnly: true, links: [
        ['/dashboard/earnings', 'Balance'], ['/dashboard/rewards', 'Rewards']
    ] },
    { title: 'My Profile', icon: User, links: [['/dashboard/profile']] }
];

const mobileLinks = [
    { title: 'Find Mentors', icon: Search, links: [['/find-mentor']] },
    { title: 'Leaderboard', icon: Trophy, links: [['/leaderboard']] },
    { title: 'Help Center', icon: HelpCircle, links: [['/help']] }
];

function Sidebar({ items, active, close }) {
    const navigate = useNavigate();
    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login', { replace: true });
    }

    return (
        <nav aria-label="Dashboard" className="p-4 space-y-1.5">
            <div className="flex items-center justify-between px-3 mb-3">
                <span className="text-xs font-semibold tracking-wider uppercase text-slate-500">Workspace</span>
                {close && <button onClick={close} aria-label="Close menu" className="p-2"><X size={20} /></button>}
            </div>
            {(close ? [...items, ...mobileLinks] : items).map(item => (
                <Link key={item.title} to={item.links[0][0]} onClick={close}
                    aria-current={active === item ? 'location' : undefined}
                    className={'flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ' +
                        (active === item ? 'text-primary-700 bg-primary-50 ring-1 ring-inset ring-primary-100' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50')}>
                    <item.icon size={18} />{item.title}
                </Link>
            ))}
            {close && <button className="flex items-center gap-3 px-3 py-3 text-sm text-slate-600" onClick={logout}>
                <LogOut size={18} />Logout
            </button>}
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
                <aside className="hidden lg:block border-r border-slate-200 bg-white">
                    <div className="sticky top-[65px] pt-4 max-h-[calc(100dvh-65px)] overflow-y-auto">
                        <Sidebar items={items} active={active} />
                    </div>
                </aside>
                <dialog ref={menu} aria-label="Dashboard navigation" className="m-0 h-[100dvh] max-h-none w-72 max-w-[90vw] backdrop:bg-slate-900/40">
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
