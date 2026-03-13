import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MessageSquare, CheckCircle2, XCircle, Radio } from 'lucide-react';
import { formatDate, getStatusColor } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const SessionCard = ({ session, onComplete, onCancel }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isTeacher = session.teacherId?._id === user?._id;
  const partner = isTeacher ? session.learnerId : session.teacherId;
  const statusClass = getStatusColor(session.status);

  return (
    <div className="glass-card-hover p-5 flex flex-col gap-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-white truncate">
            {session.skillId?.title || 'Untitled Session'}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {isTeacher ? '🎓 Teaching' : '📚 Learning'}
          </p>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusClass}`}>
          {session.status === 'live' && <Radio className="inline w-3 h-3 mr-1" />}
          {session.status}
        </span>
      </div>

      {/* Partner info */}
      {partner && (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-xs font-bold text-white">
            {partner.name?.charAt(0)?.toUpperCase()}
          </div>
          <span className="text-sm text-gray-300">with <strong className="text-white">{partner.name}</strong></span>
        </div>
      )}

      {/* Time */}
      <div className="flex items-center gap-4 text-gray-400 text-xs">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDate(session.scheduledTime)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          <span>{session.duration} min</span>
        </div>
      </div>

      {/* Credits */}
      <p className="text-xs text-amber-400 font-medium">⚡ {session.credits} credits</p>

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        {/* Chat button */}
        <button
          onClick={() => navigate(`/chat/${session._id}`)}
          className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
        >
          <MessageSquare className="w-3.5 h-3.5" /> Chat
        </button>

        {/* Complete button (only for scheduled/live) */}
        {['scheduled', 'live'].includes(session.status) && onComplete && (
          <button
            onClick={() => onComplete(session._id)}
            className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Complete
          </button>
        )}

        {/* Cancel button */}
        {['scheduled', 'live'].includes(session.status) && onCancel && (
          <button
            onClick={() => onCancel(session._id)}
            className="text-xs py-2 px-3 flex items-center gap-1.5 text-red-400 hover:text-red-300 bg-red-900/20 hover:bg-red-900/40 rounded-xl transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" /> Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default SessionCard;
