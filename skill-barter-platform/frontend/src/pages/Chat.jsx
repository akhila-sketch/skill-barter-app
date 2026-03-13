import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { chatService } from '../services/chatService';
import { sessionService } from '../services/sessionService';
import { formatRelativeTime } from '../utils/helpers';
import { Send, MessageSquare, ArrowLeft } from 'lucide-react';

let socket;

const Chat = () => {
  const { sessionId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  // Init socket
  useEffect(() => {
    socket = io('http://localhost:5000', { auth: { token } });
    socket.emit('register', user._id);

    socket.on('receiveMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('userTyping', ({ username }) => {
      setTyping(`${username} is typing...`);
      setTimeout(() => setTyping(''), 2000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Load all sessions for session list sidebar
  useEffect(() => {
    sessionService.getAll().then((d) => setSessions(d.sessions || [])).catch(() => {});
  }, []);

  // Load specific session from URL param
  useEffect(() => {
    if (sessionId) {
      const found = sessions.find((s) => s._id === sessionId);
      if (found) openSession(found);
    }
  }, [sessionId, sessions]);

  const openSession = async (session) => {
    setActiveSession(session);
    socket.emit('joinRoom', session._id);
    try {
      const data = await chatService.getMessages(session._id);
      setMessages(data.messages || []);
    } catch (e) {
      console.error(e);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeSession) return;
    const text = input.trim();
    setInput('');
    setSending(true);
    setError('');

    try {
      const partner = activeSession.teacherId._id === user._id ? activeSession.learnerId : activeSession.teacherId;
      const data = await chatService.sendMessage({
        sessionId: activeSession._id,
        receiverId: partner._id,
        message: text,
      });

      // Add own message to list
      setMessages((prev) => [...prev, data.message]);

      // Emit via socket for realtime delivery
      socket.emit('sendMessage', { sessionId: activeSession._id, message: data.message });
    } catch (err) {
      setError(err.response?.data?.message || 'Message blocked.');
    } finally {
      setSending(false);
    }
  };

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTyping = () => {
    socket.emit('typing', { sessionId: activeSession?._id, userId: user._id, username: user.name });
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4 animate-fade-in">
      {/* Session list */}
      <div className="w-72 hidden sm:flex flex-col glass-card overflow-hidden flex-shrink-0">
        <div className="p-4 border-b border-white/10">
          <h2 className="font-bold text-white">Conversations</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {sessions.length === 0 ? (
            <p className="text-gray-500 text-sm text-center p-6">No sessions yet</p>
          ) : (
            sessions.map((session) => {
              const partner = session.teacherId?._id === user._id ? session.learnerId : session.teacherId;
              const isActive = activeSession?._id === session._id;
              return (
                <button
                  key={session._id}
                  onClick={() => openSession(session)}
                  className={`w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/10 transition-colors ${isActive ? 'bg-primary-900/30' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {partner?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{session.skillId?.title}</p>
                      <p className="text-gray-400 text-xs truncate">with {partner?.name}</p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col glass-card overflow-hidden">
        {activeSession ? (
          <>
            {/* Chat header */}
            <div className="p-4 border-b border-white/10 flex items-center gap-3">
              <button onClick={() => setActiveSession(null)} className="sm:hidden text-gray-400">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white text-sm font-bold">
                {(activeSession.teacherId._id === user._id ? activeSession.learnerId : activeSession.teacherId)?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{activeSession.skillId?.title}</p>
                <p className="text-gray-400 text-xs">
                  with {(activeSession.teacherId._id === user._id ? activeSession.learnerId : activeSession.teacherId)?.name}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 && (
                <p className="text-center text-gray-500 text-sm mt-10">No messages yet. Say hello! 👋</p>
              )}
              {messages.map((msg) => {
                const isMine = msg.senderId?._id === user._id || msg.senderId === user._id;
                return (
                  <div key={msg._id || Math.random()} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                      isMine
                        ? 'bg-primary-600 text-white rounded-br-sm'
                        : 'bg-white/10 text-gray-200 rounded-bl-sm'
                    }`}>
                      <p className="text-sm">{msg.message}</p>
                      <p className="text-xs mt-1 opacity-60">{formatRelativeTime(msg.timestamp || msg.createdAt)}</p>
                    </div>
                  </div>
                );
              })}
              {typing && <p className="text-xs text-gray-500 italic">{typing}</p>}
              <div ref={messagesEndRef} />
            </div>

            {/* Error */}
            {error && (
              <div className="px-4 py-2 bg-red-900/30 border-t border-red-500/40 text-red-300 text-sm">{error}</div>
            )}

            {/* Input */}
            <form onSubmit={sendMessage} className="p-4 border-t border-white/10 flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleTyping}
                placeholder="Type a message..."
                className="input-field flex-1"
                autoFocus
              />
              <button type="submit" disabled={sending || !input.trim()} className="btn-primary px-4 py-3 flex-shrink-0">
                {sending ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageSquare className="w-16 h-16 text-gray-600 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Select a Conversation</h3>
            <p className="text-gray-400 text-sm">
              {sessions.length === 0
                ? 'Book a session to start chatting!'
                : 'Pick a session from the left to open the chat.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
