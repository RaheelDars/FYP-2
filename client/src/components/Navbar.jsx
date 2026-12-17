import { UnreadBadge, useInbox } from './Inbox';
import BrandLink from './BrandLink';
import { displayName } from '../displayName';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, HelpCircle, LayoutDashboard, LogIn, LogOut, Menu, MessageCircle, Search, Trophy, Video, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const Navbar = ({ openWorkspace }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { total } = useInbox();
    const landing = location.pathname === '/';
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        setIsMenuOpen(false);
        if (landing && location.hash === '#how-it-works') {
            document.getElementById('how-it-works')?.scrollIntoView();
        }
    }, [location.key, location.hash, landing]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path ||
        (path === '/dashboard' && location.pathname.startsWith('/dashboard/'));

    const links = token ? [
        ['/dashboard', 'Dashboard', LayoutDashboard],
        ['/find-mentor', 'Find Mentors', Search],
        ['/leaderboard', 'Leaderboard', Trophy],
        ...(landing || openWorkspace ? [['/help', 'Help Center', HelpCircle]] : [
            ['/meetings', 'Meetings', Video],
            ['/chat', 'Chat', MessageCircle]
        ])
    ] : [
        ['/find-mentor', 'Find Mentors', Search],
        ['/how-it-works', 'How it works', BookOpen],
        ['/leaderboard', 'Leaderboard', Trophy]
    ];

    const navigation = links.map(([to, label, Icon]) => (
        <Link key={to} to={to} aria-current={isActive(to) ? 'page' : undefined}
            className="p2p-nav-link">
            <Icon aria-hidden="true" size={17} className="lg:hidden xl:block" />
            {label}{to === '/chat' && <UnreadBadge />}
        </Link>
    ));

    const authLinks = (
        <>
            <Link to="/login" aria-current={isActive('/login') ? 'page' : undefined}
                className="p2p-nav-link">
                <LogIn size={17} className="lg:hidden" /> Log In
            </Link>
            <Link to="/register" className="group btn-primary hover:bg-primary-600 lg:py-2.5 lg:px-5 rounded-full">
                Get Started <ArrowRight aria-hidden="true" size={16} className="motion-safe:transition-transform group-hover:translate-x-0.5" />
            </Link>
        </>
    );

    return (
        <nav aria-label="Main" className="[-webkit-tap-highlight-color:transparent] bg-white border-b border-slate-200 sticky top-0 z-40 shadow-[0_2px_8px_rgba(15,23,42,0.035)]">
            <div className={`${openWorkspace ? 'px-5 lg:px-8' : 'home-wrap'} h-16 flex justify-between items-center gap-3`}>
                <BrandLink />

                <div className="hidden lg:flex items-center gap-4 xl:gap-7 text-sm whitespace-nowrap">
                    {navigation}
                </div>
                <div className="hidden lg:flex items-center gap-3 text-sm">
                    {token ? (
                        <>
                            <Link to="/dashboard/profile" className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl">
                                <span className="grid place-items-center w-9 h-9 rounded-full bg-primary-600 text-white font-semibold text-xs ring-2 ring-primary-100 ring-offset-2">
                                    {displayName(user?.name).split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase()}
                                </span>
                                <span className="flex flex-col">
                                    <span className="max-w-24 xl:max-w-32 truncate font-semibold text-slate-900">{displayName(user?.name)}</span>
                                    <span className="text-xs capitalize text-slate-600">{user?.role}</span>
                                </span>
                            </Link>
                            <span className="h-6 w-px bg-slate-200" />
                            <button onClick={handleLogout} aria-label="Logout" title="Logout"
                                className="p-2.5 rounded-lg text-slate-500 hover:text-red-700">
                                <LogOut size={18} />
                            </button>
                        </>
                    ) : authLinks}
                </div>

                {token && total > 0 && <Link to="/chat" aria-label={total + ' unread messages'}
                    className={'relative ml-auto mr-4 p-2 text-primary-700 ' + (landing ? '' : 'lg:hidden')}>
                    <MessageCircle size={23} />
                    <UnreadBadge className="absolute -top-1 -right-2" />
                </Link>}
                {/* Mobile Menu Button */}
                <button
                    aria-label="Navigation menu" aria-expanded={openWorkspace ? undefined : isMenuOpen} aria-haspopup={openWorkspace ? 'dialog' : undefined}
                    className="lg:hidden rounded-full border border-slate-200 p-2 text-slate-700 hover:text-primary-700"
                    onClick={openWorkspace || (() => setIsMenuOpen(!isMenuOpen))}
                >
                    {isMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="lg:hidden absolute inset-x-3 top-full mt-2 rounded-2xl border border-slate-200 bg-white shadow-lg p-2 text-sm max-h-[calc(100dvh-88px)] overflow-y-auto">
                    {navigation}
                    <div className="flex flex-col border-t border-slate-100 mt-2 pt-2 gap-1">
                        {token ? (
                            <button onClick={handleLogout} className="flex items-center gap-2 p-3 text-red-700 rounded-lg">
                                <LogOut size={17} /> Logout
                            </button>
                        ) : authLinks}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
