import { useEffect, useState } from 'react';
import { useSessionClock } from '../components/SessionTime';
import { sessionStatus } from '../components/SessionBrowser';
import axios from 'axios';
import { Outlet, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [refreshError, setRefreshError] = useState(false);
    const [withdrawals, setWithdrawals] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const now = useSessionClock();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('token');

                if (!token) {
                    navigate('/login');
                    return;
                }

                // Fetch user profile
                const profileRes = await axios.get(`${API_URL}/api/profile/me`, {
                    headers: { 'x-auth-token': token }
                });

                setUser(profileRes.data.user);
                setWithdrawals(profileRes.data.withdrawals || []);
                const loadedProfile = profileRes.data.profile;
                setProfile(loadedProfile);
                // Fetch sessions
                const sessionsRes = await axios.get(`${API_URL}/api/sessions`, {
                    headers: { 'x-auth-token': token }
                });

                setSessions(sessionsRes.data);

                // Fetch meetings
                const meetingsRes = await axios.get(`${API_URL}/api/meetings`, {
                    headers: { 'x-auth-token': token }
                });

                setMeetings(meetingsRes.data.meetings || []);

            } catch (err) {
                console.error('Dashboard error:', err);
                if (err.response?.status === 401 || err.response?.status === 404) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    navigate('/login');
                } else {
                    setError('Failed to load dashboard data');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
        const refresh = () => {
            if (document.visibilityState !== 'visible') return;
            const headers = { 'x-auth-token': localStorage.getItem('token') };
            axios.get(API_URL + '/api/meetings', { headers })
                .then(res => { setRefreshError(false); setMeetings(res.data.meetings || []); })
                .catch(() => setRefreshError(true));
        };
        window.addEventListener('focus', refresh);
        const interval = setInterval(refresh, 30000);
        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', refresh);
        };
    }, [navigate]);
    if (loading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-4xl mx-auto mt-10">
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100">
                    {error}
                </div>
            </div>
        );
    }

    const liveSessions = [...meetings, ...sessions].filter(s =>
        ['in-progress', 'scheduled', 'accepted'].includes(s.status) && sessionStatus(s, now) === 'In session');
    const upcomingMeetings = meetings.filter(m =>
        m.status === 'scheduled' &&
        Date.parse(m.scheduledAt) > now
    ).sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));

    // BookSession creates meetings, while session requests use the sessions API.
    const upcomingSessions = [
        ...sessions.filter(s =>
            ['pending', 'accepted', 'scheduled'].includes(s.status) &&
            Date.parse(s.scheduledAt) > now
        ),
        ...upcomingMeetings.map(meeting => ({ ...meeting, topic: meeting.subject }))
    ].sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));

    const completedSessions = sessions.filter(s => s.status === 'completed');
    const activity = [...sessions, ...meetings.map(m => ({ ...m, topic: m.subject }))]
        .sort((a, b) => Date.parse(b.updatedAt || b.scheduledAt) - Date.parse(a.updatedAt || a.scheduledAt));
    const completedMeetings = meetings.filter(m => m.status === 'completed');

    return (
        <div className="pt-6">
            {refreshError && <p role="alert">Meeting updates unavailable. Reload to retry.</p>}
            <Outlet context={{
                user, profile, setProfile, withdrawals, setWithdrawals, upcomingSessions, liveSessions, now, activity,
                completedCount: completedSessions.length + completedMeetings.length
            }} />
        </div>
    );
};

export default Dashboard;
