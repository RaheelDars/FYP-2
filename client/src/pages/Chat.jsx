import { useInbox, UnreadBadge } from '../components/Inbox';
import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Send, Plus, Search, Trash2, Loader2, ArrowLeft, MessageSquare, MoreVertical, CheckCircle } from 'lucide-react';
import './chat.css';
import { API_URL } from '../config';

const clock = value => new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function dayLabel(value) {
    const date = new Date(value);
    if (!value || !Number.isFinite(date.getTime())) return '';
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return 'Today';
    today.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return 'Yesterday';
    return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
}

function Avatar({ name }) {
    const colors = ['bg-indigo-100 text-indigo-800', 'bg-teal-100 text-teal-800', 'bg-amber-100 text-amber-800', 'bg-violet-100 text-violet-800'];
    return <span aria-hidden="true" className={'chat-avatar grid place-items-center shrink-0 rounded-full font-bold ' + colors[name.length % colors.length]}>
        {name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}
    </span>;
}

function DeletionNotice({ notice }) {
    const [visible, setVisible] = useState(true);
    useEffect(() => {
        const timer = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(timer);
    }, []);
    if (!visible) return null;
    return <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg w-max max-w-[90vw]">
        <CheckCircle size={18} className="text-emerald-300"/>{notice}
    </div>;
}

function ChatList({ room }) {
    const { items, loading, error } = useInbox();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [onlyUnread, setOnlyUnread] = useState(false);
    const [menu, setMenu] = useState(null);
    const [target, setTarget] = useState(null);
    const [removed, setRemoved] = useState(null);
    const visible = items.filter(item => (!onlyUnread || item.unread) &&
        [item.name, item.subject, item.preview].some(text => text?.toLowerCase().includes(query.trim().toLowerCase())));

    return <section aria-label="Chats" className="chat-list">
        <div className="p-5 pb-4">
            <div className="flex items-center gap-3">
                <h1 className="text-[1.7rem] tracking-tight">Chats</h1>
                <UnreadBadge />
                <Link to="/find-mentor" className="chat-primary ml-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-sm"><Plus size={16}/>New chat</Link>
            </div>
            <label className="flex items-center gap-2 bg-slate-100/80 border border-slate-200/70 rounded-xl px-3 mt-5 focus-within:ring-2 ring-indigo-400">
                <Search size={17} className="text-slate-500"/>
                <input aria-label="Search chats" type="search" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="Search chats" className="w-full bg-transparent text-sm py-3 focus:outline-none"/>
            </label>
            <div className="flex gap-2 mt-4">
                {['All chats', 'Unread'].map((label, i) => <button key={label} aria-pressed={onlyUnread === Boolean(i)}
                    onClick={() => setOnlyUnread(Boolean(i))}
                    className="px-3.5 py-1.5 rounded-full text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 aria-pressed:bg-indigo-100 aria-pressed:text-indigo-800">{label}</button>)}
            </div>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-3 border-t border-slate-100 pt-2">
        {error && <p role="alert" className="p-4 text-red-700">{error}</p>}
        {loading && <p className="p-5 text-slate-500">Loading chats…</p>}
        {!loading && !error && !visible.length && <div className="py-16 px-4 text-center">
            <MessageSquare size={52} className="mx-auto p-3 rounded-2xl bg-indigo-50 text-indigo-600 mb-3"/>
            <h2 className="text-lg">{query.trim() ? 'No matching chats' : onlyUnread ? 'All caught up' : 'No conversations yet'}</h2>
            {!onlyUnread && !query.trim() && <p className="mt-1 text-sm text-slate-500">Choose New chat to message a mentor.</p>}
        </div>}
        {visible.map(item => {
            const date = dayLabel(item.last);
            return <div key={item.room} className="chat-row" data-active={room === item.room}>
                <Link to={'/chat?' + new URLSearchParams({ room: item.room, name: item.name })}
                aria-current={room === item.room ? 'page' : undefined} className="flex min-w-0 flex-1 items-center gap-3 pl-3 py-4">
                <Avatar name={item.name}/>
                <span className="min-w-0 flex-1">
                    <strong className="block truncate text-[15px] text-slate-900">{item.name}{item.subject && <span className="text-xs text-indigo-700 font-medium"> · {item.subject}</span>}</strong>
                    <span className={'block text-sm mt-1 truncate ' + (item.unread ? 'font-semibold text-slate-900' : 'text-slate-500')}>
                        {item.sentByMe && 'You: '}{item.preview}
                    </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-2">
                    {date && <time className={'text-xs ' + (item.unread ? 'text-indigo-700 font-semibold' : 'text-slate-500')} dateTime={item.last}>{date === 'Today' ? clock(item.last) : date}</time>}
                    <UnreadBadge count={item.unread || 0}/>
                </span>
                </Link>
                <div className="relative" onBlur={e => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setMenu(null);
                }} onKeyDown={e => {
                    if (e.key === 'Escape') {
                        setMenu(null);
                        e.currentTarget.firstElementChild.focus();
                    }
                }}>
                    <button aria-label={'Chat options for ' + item.name} aria-expanded={menu === item.room}
                        className="rounded-full px-1.5 py-3 text-slate-500 hover:bg-indigo-100 hover:text-indigo-700"
                        onClick={() => setMenu(menu === item.room ? null : item.room)}>
                        <MoreVertical size={17}/>
                    </button>
                    {menu === item.room && <button onClick={() => { setTarget(item); setMenu(null); }}
                        className="absolute z-10 right-full top-1/2 -translate-y-1/2 flex items-center gap-2 whitespace-nowrap rounded-xl bg-white border shadow-lg text-red-700 px-4 py-3 text-sm font-medium hover:bg-red-50">
                        <Trash2 size={16}/>Delete chat
                    </button>}
                </div>
            </div>;
        })}
        </div>
        {target && <DeleteDialog chat={target} close={() => setTarget(null)} onDeleted={() => {
            if (room === target.room) navigate("/chat", { replace: true });
            setRemoved(target);
            setTarget(null);
        }}/>}
        {removed && <DeletionNotice key={removed.lastId} notice="Chat deleted for you"/>}
    </section>;
}

function DeleteDialog({ message, chat, mine, close, onDeleted }) {
    const dialog = useRef();
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const element = dialog.current;
        element.showModal();
        return () => element.close();
    }, []);
    async function remove(scope) {
        setBusy(true);
        try {
            const path = chat ? 'conversations/' + encodeURIComponent(chat.room) : 'messages/' + message._id;
            await axios.delete(API_URL + '/api/chat/' + path, {
                params: chat ? { through: chat.lastId } : { scope },
                headers: { 'x-auth-token': localStorage.getItem('token') }, timeout: 10000
            });
            onDeleted(message?._id, scope);
            window.dispatchEvent(new Event('inbox-refresh'));
        } catch {
            setFailed(true);
            setBusy(false);
        }
    }
    return <dialog ref={dialog} aria-labelledby="delete-title" onCancel={e => busy ? e.preventDefault() : close()}
        className="w-[calc(100%-2rem)] max-w-sm rounded-3xl p-6 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm">
        <Trash2 size={44} className="bg-red-50 text-red-600 p-3 rounded-xl"/>
        <h2 id="delete-title" className="text-xl mt-4">{chat ? 'Delete chat with ' + chat.name + '?' : 'Delete message?'}</h2>
        {chat ? <p className="my-4 text-sm text-slate-600">This removes {chat.subject ? 'the ' + chat.subject + ' chat' : 'this chat'} and its history for you only. A new message will bring the chat back without the old history.</p> : <>
            <p className="my-3 bg-slate-50 rounded-xl p-3 text-sm line-clamp-3 break-words">{message.message}</p>
            <p className="text-sm text-slate-600 mb-5">{mine ? 'Deleting for everyone removes this message from the conversation for all participants. This cannot be undone.' : 'This removes the message from your view only.'}</p>
        </>}
        {failed && <p role="alert" className="text-red-700 mb-3 text-sm">Could not delete. Refresh and try again.</p>}
        <div className="grid gap-2 text-sm font-semibold">
            {mine && <button disabled={busy} onClick={() => remove('everyone')} className="py-3 rounded-xl bg-red-600 text-white hover:bg-red-700">Delete for everyone</button>}
            <button disabled={busy} onClick={() => remove('me')} className="py-3 rounded-xl bg-red-50 text-red-700 hover:bg-red-100">{chat ? 'Delete chat for me' : 'Delete for me'}</button>
            <button autoFocus disabled={busy} onClick={close} className="py-3 rounded-xl hover:bg-slate-100">Cancel</button>
        </div>
    </dialog>;
}

const Chat = () => {
    const [params] = useSearchParams();
    const user = JSON.parse(localStorage.getItem('user'));
    const peer = params.get('peer');
    const room = peer ? [user.id, peer].sort().join('_') : params.get('room');
    const { items: inbox } = useInbox();
    return <div className="chat-shell" data-open={Boolean(room)}>
        <ChatList room={room}/>
        {!room ? <section className="chat-welcome">
            <img src="/chat-welcome.svg" alt="" width="260" height="179"/>
            <h2 className="text-[1.65rem] mt-5">{inbox.length ? 'Your conversations' : 'Start a conversation'}</h2>
            <p className="text-sm leading-6 text-slate-600 mt-2 max-w-[17rem]">
                {inbox.length ? 'Choose a chat to continue, or start a new one with a mentor.' : 'Find a mentor to ask a question or plan your next session.'}
            </p>
            {inbox.length ? <Link to={'/chat?' + new URLSearchParams({ room: inbox[0].room, name: inbox[0].name })}
                className="chat-primary mt-6 px-5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2">
                <MessageSquare size={17}/>Open latest chat
            </Link> : <Link to="/find-mentor" className="chat-primary mt-6 px-5 py-3 rounded-xl text-sm font-semibold">Find a mentor</Link>}
        </section> : <Conversation key={room} room={room} user={user} requestedName={params.get('name')}/>}
    </div>;
};

function Conversation({ room, user, requestedName }) {
    const [selectedId, setSelectedId] = useState(null);
    const [deletion, setDeletion] = useState(null);
    const [currentMessage, setCurrentMessage] = useState('');
    const [messageList, setMessageList] = useState([]);
    const { items: inbox } = useInbox();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const scrollRef = useRef();
    const connection = useRef();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const headers = { 'x-auth-token': token };
        setError('');
        if (!room) return;
        const socket = io(API_URL, { auth: { token } });
        connection.current = socket;
        setCurrentMessage('');
        setDeletion(null);
        setMessageList([]);
        setLoading(true);
        setSending(false);
        const deleted = new Set();
        let cutoff;
        function keep(msg) {
            if (deleted.has(msg._id)) return false;
            if (!cutoff) return true;
            const delta = Date.parse(msg.createdAt) - Date.parse(cutoff.createdAt);
            return delta > 0 || (delta === 0 && msg._id > cutoff.through);
        }
        socket.on('conversation_deleted', event => {
            if (event.room !== room) return;
            cutoff = event;
            setMessageList(list => list.filter(keep));
        });
        socket.on('message_deleted', event => {
            if (event.room !== room) return;
            setDeletion(event);
            deleted.add(event.messageId);
            setMessageList(list => list.filter(msg => msg._id !== event.messageId));
        });
        function merge(messages) {
            setMessageList(list => Array.from(new Map([...list, ...messages].map(m => [m._id, m])).values())
                .filter(keep)
                .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a._id.localeCompare(b._id)));
        }
        socket.on('receive_message', msg => {
            if (msg.room === room) merge([msg]);
        });
        socket.on('connect_error', () => setError('Cannot connect. Check your connection or sign in again.'));
        socket.on('disconnect', () => {
            setLoading(true);
            setError('Connection lost. Reconnecting...');
        });
        socket.on('connect', () => {
            setMessageList([]);
            socket.timeout(10000).emit('join_room', room, async (err, joined) => {
                if (connection.current !== socket) return;
                if (err || !joined) return setError('Unable to join this room.');
                setError('');
                try {
                    const res = await axios.get(API_URL + '/api/chat/history/' + encodeURIComponent(room), { headers });
                    if (connection.current === socket) merge(res.data);
                } catch {
                    if (connection.current === socket) setError('Could not load previous messages.');
                } finally {
                    if (connection.current === socket && socket.connected) setLoading(false);
                }
            });
        });
        return () => {
            connection.current = null;
            socket.removeAllListeners();
            socket.disconnect();
        };
    }, [room]);

    useEffect(() => {
        if (scrollRef.current && !loading) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messageList.at(-1)?._id, loading]);

    const latest = messageList.at(-1);
    const userId = user.id;
    useEffect(() => {
        if (loading || !room || latest?.room !== room ||
            !messageList.some(msg => msg.unreadFor === userId)) return;
        let pending = false;
        let done = false;
        function markRead() {
            if (pending || done || document.visibilityState !== 'visible' || !document.hasFocus()) return;
            pending = true;
            axios.post(API_URL + '/api/chat/read/' + encodeURIComponent(room), { through: latest._id },
                { headers: { 'x-auth-token': localStorage.getItem('token') } })
                .then(() => {
                    done = true;
                    const seen = new Set(messageList.map(msg => msg._id));
                    setMessageList(list => list.map(msg => seen.has(msg._id) && msg.unreadFor === userId
                        ? { ...msg, unreadFor: undefined } : msg));
                })
                .catch(() => { pending = false; });
        }
        markRead();
        document.addEventListener('visibilitychange', markRead);
        window.addEventListener('focus', markRead);
        window.addEventListener('online', markRead);
        return () => {
            document.removeEventListener('visibilitychange', markRead);
            window.removeEventListener('focus', markRead);
            window.removeEventListener('online', markRead);
        };
    }, [room, latest, loading, userId, messageList]);

    function sendMessage() {
        const socket = connection.current;
        if (!currentMessage.trim() || sending || loading || !socket?.connected) return;
        setSending(true);
        socket.timeout(10000).emit('send_message', { room, message: currentMessage }, (err, saved) => {
            if (connection.current !== socket) return;
            setSending(false);
            if (err || !saved) return setError('Delivery unconfirmed. Check the conversation before retrying.');
            setError('');
            setCurrentMessage('');
        });
    }



    const contact = inbox.find(item => item.room === room);
    const direct = /^[a-f0-9]{24}_[a-f0-9]{24}$/i.test(room);
    const meeting = /^[a-f0-9]{24}$/i.test(room);
    const name = contact?.name || requestedName || (direct ? 'Direct message' : meeting ? 'Meeting chat' : room);
    const selected = messageList.find(msg => msg._id === selectedId && msg.room === room);
    return <section className="chat-thread">
        <header className="welcome-panel flex-nowrap justify-start gap-3 rounded-none p-4 sm:px-6 sm:py-4 shrink-0">
            <Link to="/chat" aria-label="Back to chats" className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white focus-visible:outline-white"><ArrowLeft size={20}/></Link>
            <Avatar name={name}/>
            <div className="min-w-0">
                <h1 className="text-lg truncate">{name}</h1>
                <p className="text-xs text-primary-100 truncate">{direct ? 'Direct message' : meeting ? contact?.subject || 'Meeting chat' : 'Public room'}</p>
            </div>
        </header>
        <div ref={scrollRef} role="log" aria-label="Conversation" className="chat-canvas flex-1 overflow-y-auto px-3 sm:px-6 py-5">
            {loading && !error && <Loader2 aria-label="Connecting" className="animate-spin mx-auto mt-8 text-indigo-600"/>}
            {!loading && !error && !messageList.length && <div className="h-full grid place-content-center text-center">
                <MessageSquare size={58} className="mx-auto p-4 bg-white shadow-sm text-indigo-600 rounded-2xl"/>
                <h2 className="text-xl mt-4">Start the conversation</h2>
                <p className="text-sm text-slate-500 mt-1">Say hello or ask a question.</p>
            </div>}
            {!loading && messageList.map((msg, i) => {
                const mine = msg.sender === userId;
                const previous = messageList[i - 1];
                const date = dayLabel(msg.createdAt);
                const newDay = !previous || date !== dayLabel(previous.createdAt);
                const newGroup = newDay || previous.sender !== msg.sender || Date.parse(msg.createdAt) - Date.parse(previous.createdAt) > 300000;
                return <div key={msg._id}>
                    {newDay && <div className="chat-date flex items-center justify-center gap-4 mb-5 mt-2"><span className="text-xs font-medium text-slate-500">{date}</span></div>}
                    {!mine && newGroup && <strong className="block text-xs text-indigo-700 ml-1 mt-4">{msg.senderName}</strong>}
                    <div className={'group flex gap-1.5 items-center ' + (mine ? 'justify-end ' : '') + (newGroup && mine ? 'mt-4' : 'mt-1.5')}>
                        <div className={'max-w-[80%] sm:max-w-[72%] rounded-2xl px-4 py-2.5 shadow-sm ' + (mine ? 'chat-sent order-last text-white rounded-br-md' : 'bg-white text-slate-900 border border-slate-100 rounded-bl-md')}>
                            <p className="text-sm whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">{msg.message}</p>
                            <time dateTime={msg.createdAt} className={'block text-[11px] text-right mt-1 ' + (mine ? 'text-indigo-100' : 'text-slate-500')}>{clock(msg.createdAt)}</time>
                        </div>
                        <button onClick={() => setSelectedId(msg._id)} title="Delete message" aria-label="Delete message"
                            className="chat-delete p-2.5 rounded-full text-slate-500 hover:text-red-600 hover:bg-white focus-visible:text-red-600">
                            <Trash2 size={15}/>
                        </button>
                    </div>
                </div>;
            })}
        </div>
        {error && <p role="alert" className="px-4 py-2 text-sm bg-red-50 text-red-700">{error}</p>}
        <div className="p-3 sm:p-4 border-t border-slate-100">
            <div className="flex items-end gap-2 bg-slate-50 rounded-2xl border border-slate-200 p-2 focus-within:ring-2 ring-indigo-400">
                <textarea rows={Math.min(5, currentMessage.split('\n').length)} aria-label="Message"
                    className="flex-1 py-2.5 px-2 resize-none bg-transparent text-sm leading-6 focus:outline-none"
                    maxLength={4000} readOnly={sending} disabled={loading} value={currentMessage} placeholder="Write a message…"
                    onChange={e => setCurrentMessage(e.target.value)}
                    onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            sendMessage();
                        }
                    }}/>
                <button onClick={sendMessage} aria-label="Send message" disabled={sending || loading || !currentMessage.trim()}
                    className="chat-primary p-3 rounded-xl disabled:opacity-60">
                    {sending ? <Loader2 size={20} className="animate-spin"/> : <Send size={20}/>}
                </button>
            </div>
        </div>
        {deletion?.room === room && <DeletionNotice key={deletion.messageId}
            notice={deletion.scope === 'everyone' ? 'Message deleted for everyone' : 'Message deleted for you'}/>}
        {selected && <DeleteDialog message={selected} mine={selected.sender === userId} close={() => setSelectedId(null)}
            onDeleted={(id, scope) => {
                setDeletion({ room, messageId: id, scope });
                setMessageList(list => list.filter(msg => msg._id !== id));
            }}/>}
    </section>;
}

export default Chat;
