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
        </div>
    );
}
