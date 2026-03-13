import { useState, useEffect } from 'react';
import { sessionService } from '../services/sessionService';
import { formatDate, getStatusColor } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { History, ChevronRight, Star } from 'lucide-react';

const SessionHistory = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    sessionService.getHistory()
      .then((d) => setSessions(d.sessions || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Session History</h1>
        <p className="text-gray-400 text-sm">Your completed and cancelled sessions</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="text-center py-20">
          <History className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg font-medium">No history yet</p>
          <p className="text-gray-500 text-sm mt-1">Complete a session to see it here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const isTeacher = session.teacherId?._id === user?._id;
            const partner = isTeacher ? session.learnerId : session.teacherId;
            const statusClass = getStatusColor(session.status);

            return (
              <div key={session._id} className="glass-card-hover p-5 flex items-center gap-4">
                {/* Skill icon placeholder */}
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600/20 to-accent-purple/20 border border-primary-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">{isTeacher ? '🎓' : '📚'}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold truncate">{session.skillId?.title || 'Untitled Session'}</p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    {isTeacher ? 'Taught' : 'Learned'} · with <strong className="text-gray-300">{partner?.name}</strong>
                  </p>
                  <p className="text-gray-500 text-xs mt-0.5">{formatDate(session.scheduledTime)}</p>
                </div>

                {/* Credits */}
                <div className="text-center flex-shrink-0">
                  <p className={`text-sm font-bold ${isTeacher ? 'text-emerald-400' : 'text-red-400'}`}>
                    {isTeacher ? `+${session.credits}` : `-${session.credits}`}
                  </p>
                  <p className="text-xs text-gray-500">credits</p>
                </div>

                {/* Status */}
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize flex-shrink-0 ${statusClass}`}>
                  {session.status}
                </span>

                {/* Review */}
                {session.review?.rating && (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span className="text-sm font-medium text-white">{session.review.rating}</span>
                  </div>
                )}

                {/* Chat */}
                <button
                  onClick={() => navigate(`/chat/${session._id}`)}
                  className="text-gray-400 hover:text-white transition-colors flex-shrink-0"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary */}
      {!loading && sessions.length > 0 && (
        <div className="glass-card p-5 flex flex-wrap gap-6">
          <div>
            <p className="text-2xl font-black text-white">{sessions.length}</p>
            <p className="text-xs text-gray-500">Total sessions</p>
          </div>
          <div>
            <p className="text-2xl font-black text-emerald-400">{sessions.filter(s => s.status === 'completed').length}</p>
            <p className="text-xs text-gray-500">Completed</p>
          </div>
          <div>
            <p className="text-2xl font-black text-red-400">{sessions.filter(s => s.status === 'cancelled').length}</p>
            <p className="text-xs text-gray-500">Cancelled</p>
          </div>
          <div>
            <p className="text-2xl font-black text-primary-400">
              {sessions
                .filter(s => s.status === 'completed')
                .reduce((acc, s) => {
                  const isTeacher = s.teacherId?._id === user?._id;
                  return acc + (isTeacher ? s.credits : -s.credits);
                }, 0)}
            </p>
            <p className="text-xs text-gray-500">Net credits</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionHistory;
