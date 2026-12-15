import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Send, User, Clock, ArrowLeft, MessageSquare } from 'lucide-react';
import { API_URL } from '../config';

const Chat = () => {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const peer = params.get('peer');
    const room = peer ? [user.id, peer].sort().join('_') : params.get('room');
    const [roomInput, setRoomInput] = useState('');
    const [currentMessage, setCurrentMessage] = useState('');
    const [messageList, setMessageList] = useState([]);
    const [inbox, setInbox] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);
    const scrollRef = useRef();
    const connection = useRef();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const headers = { 'x-auth-token': token };
        setError('');
        if (!room) {
            axios.get(API_URL + '/api/chat/inbox', { headers }).then(res => setInbox(res.data))
                .catch(() => setError('Could not load conversations.'));
            return;
        }
        const socket = io(API_URL, { auth: { token } });
        connection.current = socket;
        setCurrentMessage('');
        setMessageList([]);
        setLoading(true);
        setSending(false);
        function merge(messages) {
            setMessageList(list => Array.from(new Map([...list, ...messages].map(m => [m._id, m])).values())
                .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)));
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
        scrollRef.current?.scrollIntoView({ block: 'nearest' });
    }, [messageList]);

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

    function joinRoom() {
        if (roomInput.trim()) navigate('/chat?room=' + encodeURIComponent(roomInput.trim()));
    }

    if (!room) {
        return (
            <div className="max-w-lg mx-auto mt-8">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Back
                </button>
                <div className="card text-center sm:p-8">
                    <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <MessageSquare className="w-8 h-8" />
                    </div>
                    {error && <p role="alert">{error}</p>}
                    {inbox.length > 0 && <div className="text-left mb-6">
                        <h2 className="text-xl mb-2">Direct messages</h2>
                        {inbox.map(item => <button key={item.room}
                            className="block w-full text-left py-3 border-b text-primary-700"
                            onClick={() => navigate('/chat?' + new URLSearchParams(item))}>{item.name}</button>)}
                    </div>}
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Join a Chat Room</h2>
                    <p className="text-slate-500 mb-6">Named rooms are public to signed-in users. Enter a room ID (e.g."General","React-Help") to start chatting.</p>

                    <input
                        type="text"
                        placeholder="Enter Room Name..."
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl mb-4 focus:ring-2 focus:ring-primary-500 outline-none transition"
                        onChange={(e) => setRoomInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && joinRoom()}
                    />
                    <button
                        onClick={joinRoom}
                        className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold hover:bg-primary-700 transition shadow-sm"
                    >
                        Join Room
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto mt-5">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition"
            >
                <ArrowLeft className="w-5 h-5" />
                Back
            </button>

            <div className="bg-white rounded-2xl shadow-md border border-slate-200 flex flex-col h-[calc(100dvh-11rem)] min-h-[22rem] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary-800 to-primary-600 p-4 text-white flex items-center justify-between shadow-md">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold">{params.get('name') || 'Live Mentorship Chat'}</h3>
                            <p className="text-xs text-primary-100 break-all">{peer || inbox.some(item => item.room === room) || /^[a-f0-9]{24}_[a-f0-9]{24}$/i.test(room) ? 'Direct message' : 'Room ID: ' + room}</p>
                        </div>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-grow p-3 sm:p-6 overflow-y-auto bg-slate-50 space-y-4 custom-scrollbar">
                    {loading ? (
                        <div className="flex justify-center items-center h-full">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                        </div>
                    ) : messageList.length === 0 ? (
                        <div className="text-center py-10">
                            <p className="text-slate-600 text-sm">No messages yet. Send a message to start the conversation!</p>
                        </div>
                    ) : (
                        messageList.map((msg, index) => {
                            const isMe = msg.sender === user.id;
                            return (
                                <div
                                    key={index}
                                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                                >
                                    <div className={`flex items-center gap-2 mb-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                            {isMe ? 'You' : msg.senderName}
                                        </span>
                                    </div>
                                    <div
                                        className={`break-words max-w-[85%] sm:max-w-[75%] px-4 py-2 shadow-sm ${isMe
                                            ? 'bg-primary-600 text-white rounded-2xl rounded-tr-none'
                                            : 'bg-white text-slate-800 border border-slate-100 rounded-2xl rounded-tl-none'
                                            }`}
                                    >
                                        <p className="text-sm leading-relaxed">{msg.message}</p>
                                    </div>
                                    <div className={`flex items-center gap-1 mt-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                                        <Clock className="w-3 h-3 text-slate-600" />
                                        <span className="text-xs text-slate-600 uppercase">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <div ref={scrollRef} />
                                </div>
                            );
                        })
                    )}
                </div>

                {error && <p role="alert" className="p-3 text-red-700">{error}</p>}
                <div className="p-4 bg-white border-t border-slate-100">
                    <div className="flex gap-3 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
                        <input
                            type="text"
                            value={currentMessage}
                            maxLength={4000} disabled={sending || loading}
                            placeholder="Type your message here..."
                            className="min-w-0 flex-grow px-4 py-2 bg-transparent focus:outline-none text-slate-700 text-sm"
                            onChange={(event) => setCurrentMessage(event.target.value)}
                            onKeyPress={(event) => {
                                event.key ==="Enter" && sendMessage();
                            }}
                        />
                        <button
                            onClick={sendMessage}
                            aria-label="Send message" disabled={sending || loading || !currentMessage.trim()}
                            className="bg-primary-600 text-white p-2.5 rounded-xl hover:bg-primary-700 transition-all  disabled:opacity-40 shadow-sm"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Chat;
