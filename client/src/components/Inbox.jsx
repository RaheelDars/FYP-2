import { createContext, useContext, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';

const Inbox = createContext(null);
export const useInbox = () => useContext(Inbox);

export function InboxProvider({ children }) {
    useLocation();
    const token = localStorage.getItem('token');
    const [data, setData] = useState(null);
    useEffect(() => {
        if (!token) {
            setData(null);
            return;
        }
        let controller;
        async function refresh() {
            controller?.abort();
            controller = new AbortController();
            const { signal } = controller;
            try {
                const res = await axios.get(API_URL + '/api/chat/inbox', {
                    headers: { 'x-auth-token': token }, signal
                });
                if (!signal.aborted) setData({ token, items: res.data });
            } catch {
                if (!signal.aborted) setData(old => ({
                    token, items: old?.token === token ? old.items : [], error: 'Could not refresh chats.'
                }));
            }
        }
        refresh();
        window.addEventListener('inbox-refresh', refresh);
        window.addEventListener('online', refresh);
        window.addEventListener('focus', refresh);
        return () => {
            controller.abort();
            window.removeEventListener('inbox-refresh', refresh);
            window.removeEventListener('online', refresh);
            window.removeEventListener('focus', refresh);
        };
    }, [token]);
    const current = data?.token === token ? data : null;
    const items = current?.items || [];
    const total = items.reduce((sum, item) => sum + (item.unread || 0), 0);
    return <Inbox.Provider value={{ items, total, loading: !current, error: current?.error }}>
        {children}
    </Inbox.Provider>;
}

export function UnreadBadge({ count, room, className = '' }) {
    const { total, items } = useInbox();
    const value = room ? items.find(item => item.room === room)?.unread : count ?? total;
    if (!value) return null;
    return <span aria-label={value + ' unread messages'}
        className={'inline-flex shrink-0 items-center justify-center rounded-full bg-red-600 text-white min-w-[20px] h-5 px-1.5 text-xs font-bold ring-2 ring-white ' + className}>
        +{value}
    </span>;
}
