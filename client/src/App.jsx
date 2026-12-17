import { InboxProvider } from './components/Inbox';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import io from 'socket.io-client';
import { API_URL } from './config';
import { Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import HowItWorks from './pages/HowItWorks';
import Recovery from './components/Recovery';
import Help from './pages/Help';
import Meetings from './pages/Meetings';
import Dashboard from './pages/Dashboard';
import FindMentor from './pages/FindMentor';
import BookSession from './pages/BookSession';
import Leaderboard from './pages/Leaderboard';
import Chat from './pages/Chat';
import Login from './pages/Login';
import Register from './pages/Register';

import DashboardLayout from './components/DashboardLayout';
import Overview from './pages/dashboard/Overview';
import Profile from './pages/dashboard/Profile';
import Earnings from './pages/dashboard/Earnings';
import Rewards from './pages/dashboard/Rewards';
import { Sessions, Activity } from './pages/dashboard/Sessions';

function MessageAlerts() {
    const { pathname, search } = useLocation();
    const token = localStorage.getItem('token');
    const id = JSON.parse(localStorage.getItem('user'))?.id;
    const [notice, setNotice] = useState(null);

    useEffect(() => {
        if (!token || !id) return;
        const socket = io(API_URL, { auth: { token } });
        const refresh = () => window.dispatchEvent(new Event('inbox-refresh'));
        let timer;
        socket.on('connect', refresh);
        socket.on('inbox_read', refresh);
        socket.on('conversation_deleted', ({ room }) => {
            setNotice(old => old?.room === room ? null : old);
            refresh();
        });
        socket.on('message_deleted', ({ room }) => {
            setNotice(old => old?.room === room ? null : old);
            refresh();
        });
        socket.on('inbox_changed', message => {
            refresh();
            setNotice(message);
            clearTimeout(timer);
            timer = setTimeout(() => setNotice(null), 6000);
        });
        return () => {
            clearTimeout(timer);
            socket.disconnect();
        };
    }, [token, id]);

    useEffect(() => setNotice(null), [pathname, search, token]);
    if (!notice || !token) return null;
    const sent = notice.sender === id;
    const content = <>
        <strong className="block truncate text-primary-700">{sent ? 'Message sent' : notice.name}</strong>
        <span className="block truncate text-sm text-slate-600">{notice.preview}</span>
    </>;
    return <div role="status" className="fixed z-[100] top-4 right-4 left-4 sm:left-auto sm:w-80 rounded-2xl border border-primary-100 bg-white shadow-xl">
        {sent ? <div className="p-4 pr-12">{content}</div> :
            <Link className="block p-4 pr-12" onClick={() => setNotice(null)}
                to={'/chat?' + new URLSearchParams({ room: notice.room, name: notice.name })}>
                {content}
            </Link>}
        <button aria-label="Dismiss notification" onClick={() => setNotice(null)}
            className="absolute right-2 top-2 h-9 w-9 rounded-full text-xl text-slate-600 hover:bg-slate-100">×</button>
    </div>;
}

function PublicLayout() {
    return <>
        <Navbar />
        <main className="flex-grow"><Outlet /></main>
        <Footer />
    </>;
}

export default function App() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <MessageAlerts />
            <InboxProvider>
            <Routes>
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/how-it-works" element={<HowItWorks />} />
                    <Route element={<div className="container mx-auto p-4"><Outlet /></div>}>
                        <Route path="/forgot-password" element={<Recovery />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                    </Route>
                </Route>
                <Route element={<DashboardLayout />}>
                    <Route path="/help" element={<Help />} />
                    <Route path="/guidelines" element={<Help />} />
                    <Route path="/find-mentor" element={<FindMentor />} />
                    <Route path="/leaderboard" element={<Leaderboard />} />
                    <Route element={<ProtectedRoute><Outlet /></ProtectedRoute>}>
                        <Route path="/meetings" element={<Meetings />} />
                        <Route path="/chat" element={<Chat />} />
                        <Route path="/book/:mentorId" element={<BookSession />} />
                        <Route path="/dashboard" element={<Dashboard />}>
                            <Route index element={<Overview />} />
                            <Route path="profile" element={<Profile />} />
                            <Route path="sessions" element={<Sessions />} />
                            <Route path="activity" element={<Activity />} />
                            <Route path="earnings" element={<Earnings />} />
                            <Route path="rewards" element={<Rewards />} />
                        </Route>
                    </Route>
                    <Route path="*" element={<Help />} />
                </Route>
            </Routes>
            </InboxProvider>
        </div>
    );
}
