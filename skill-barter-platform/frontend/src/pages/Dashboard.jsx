import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TrustScoreWidget from '../components/TrustScoreWidget';
import CreditWidget from '../components/CreditWidget';
import SessionCard from '../components/SessionCard';
import { sessionService } from '../services/sessionService';
import { getCountdown, formatDate } from '../utils/helpers';
import {
  BookOpen, Calendar, MessageSquare, User, Zap, Clock,
} from 'lucide-react';

const Dashboard = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!upcomingSessions.length) return;
    const next = upcomingSessions[0];
    const timer = setInterval(() => {
      setCountdown(getCountdown(next.scheduledTime));
    }, 1000);
    setCountdown(getCountdown(next.scheduledTime));
    return () => clearInterval(timer);
  }, [upcomingSessions]);

  const fetchSessions = async () => {
    try {
      const data = await sessionService.getAll('scheduled');
      setUpcomingSessions(data.sessions || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const nextSession = upcomingSessions[0];
  const isTeacher = nextSession && nextSession.teacherId?._id === user?._id;
  const partner = nextSession
    ? isTeacher ? nextSession.learnerId : nextSession.teacherId
    : null;

  const quickActions = [
    { label: 'Find a Skill', icon: BookOpen, onClick: () => navigate('/skills'), color: 'from-blue-600 to-blue-500' },
    { label: 'My Sessions', icon: Calendar, onClick: () => navigate('/sessions'), color: 'from-purple-600 to-purple-500' },
    { label: 'Open Chat', icon: MessageSquare, onClick: () => navigate('/chat'), color: 'from-teal-600 to-teal-500' },
    { label: 'View Profile', icon: User, onClick: () => navigate('/profile'), color: 'from-amber-600 to-amber-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome header */}
      <div>
        <h1 className="text-3xl font-black text-white">
          Welcome back, <span className="text-gradient">{user?.name?.split(' ')[0]}</span>! 👋
        </h1>
        <p className="text-gray-400 mt-1">Here's your skill exchange overview</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <TrustScoreWidget score={user?.trustScore || 0} />
        <CreditWidget credits={user?.credits || 0} />

        {/* Upcoming sessions */}
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            <span className="text-sm font-semibold text-gray-300">Upcoming</span>
          </div>
          <p className="text-4xl font-black text-blue-400">{upcomingSessions.length}</p>
          <p className="text-xs text-gray-500">sessions scheduled</p>
        </div>

        {/* Sessions completed */}
        <div className="stat-card">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-semibold text-gray-300">Completed</span>
          </div>
          <p className="text-4xl font-black text-emerald-400">{user?.sessionsCompleted || 0}</p>
          <p className="text-xs text-gray-500">sessions total</p>
        </div>
      </div>

      {/* Next Session Widget */}
      {nextSession && (
        <div className="glass-card p-6 bg-gradient-to-r from-primary-900/40 to-accent-purple/20 border-primary-600/30">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm font-semibold text-green-400">Next Session</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white">{nextSession.skillId?.title}</h3>
              <p className="text-gray-400 text-sm mt-1">
                with <strong className="text-white">{partner?.name}</strong> ·{' '}
                {formatDate(nextSession.scheduledTime)}
              </p>
            </div>

            {/* Countdown */}
            {countdown && !countdown.expired && (
              <div className="flex gap-3 text-center">
                {[
                  { val: countdown.days, label: 'd' },
                  { val: countdown.hours, label: 'h' },
                  { val: countdown.minutes, label: 'm' },
                  { val: countdown.seconds, label: 's' },
                ].map(({ val, label }) => (
                  <div key={label} className="bg-white/10 rounded-xl p-2 min-w-[48px]">
                    <p className="text-2xl font-black text-white">{String(val).padStart(2, '0')}</p>
                    <p className="text-xs text-gray-400">{label}</p>
                  </div>
                ))}
              </div>
            )}
            {countdown?.expired && (
              <span className="text-sm text-amber-400 font-medium">Starting now!</span>
            )}
          </div>

          <div className="flex gap-3 mt-5">
            <button onClick={() => navigate(`/chat/${nextSession._id}`)} className="btn-primary text-sm py-2.5">
              Open Chat
            </button>
            <button onClick={() => navigate('/sessions')} className="btn-secondary text-sm py-2.5">
              View Details
            </button>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map(({ label, icon: Icon, onClick, color }) => (
            <button
              key={label}
              onClick={onClick}
              className={`glass-card-hover p-5 flex flex-col items-center gap-3 group`}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-semibold text-gray-300 group-hover:text-white transition-colors">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent upcoming sessions list */}
      {upcomingSessions.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4">Upcoming Sessions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingSessions.slice(0, 4).map((session) => (
              <SessionCard key={session._id} session={session} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
