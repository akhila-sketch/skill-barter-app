import { useNavigate } from 'react-router-dom';
import { Clock, Zap, Star, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTrustLevel, truncate } from '../utils/helpers';

const categoryColors = {
  Technology: 'from-blue-600/20 to-blue-800/20 border-blue-500/30',
  Design: 'from-pink-600/20 to-pink-800/20 border-pink-500/30',
  Music: 'from-purple-600/20 to-purple-800/20 border-purple-500/30',
  Language: 'from-green-600/20 to-green-800/20 border-green-500/30',
  Business: 'from-amber-600/20 to-amber-800/20 border-amber-500/30',
  Science: 'from-cyan-600/20 to-cyan-800/20 border-cyan-500/30',
  Arts: 'from-rose-600/20 to-rose-800/20 border-rose-500/30',
  Sports: 'from-orange-600/20 to-orange-800/20 border-orange-500/30',
  Cooking: 'from-yellow-600/20 to-yellow-800/20 border-yellow-500/30',
  Other: 'from-gray-600/20 to-gray-800/20 border-gray-500/30',
};

const SkillCard = ({ skill, onBook }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const gradientClass = categoryColors[skill.category] || categoryColors.Other;
  const trustLevel = getTrustLevel(skill.teacherId?.trustScore || 0);
  const isOwner = skill.teacherId?._id === user?._id;

  return (
    <div
      className={`bg-gradient-to-br ${gradientClass} border rounded-2xl p-5 backdrop-blur-sm hover:scale-[1.02] transition-all duration-300 flex flex-col gap-4`}
    >
      {/* Category badge */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 text-gray-300">
          {skill.category}
        </span>
        <div className="flex items-center gap-1 text-amber-400">
          <Zap className="w-3.5 h-3.5" />
          <span className="text-xs font-bold">{skill.creditsRequired} credits</span>
        </div>
      </div>

      {/* Title & description */}
      <div>
        <h3 className="text-lg font-bold text-white mb-1">{skill.title}</h3>
        <p className="text-sm text-gray-400">{truncate(skill.description, 100)}</p>
      </div>

      {/* Duration */}
      <div className="flex items-center gap-1.5 text-gray-400">
        <Clock className="w-4 h-4" />
        <span className="text-sm">{skill.duration} min</span>
      </div>

      {/* Teacher info */}
      {skill.teacherId && (
        <div className="flex items-center gap-3 pt-2 border-t border-white/10">
          <div
            className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white text-sm font-bold flex-shrink-0 cursor-pointer"
            onClick={() => navigate(`/profile/${skill.teacherId._id}`)}
          >
            {skill.teacherId.profileImage ? (
              <img src={skill.teacherId.profileImage} alt="" className="w-full h-full rounded-full object-cover" />
            ) : (
              skill.teacherId.name?.charAt(0)?.toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{skill.teacherId.name}</p>
            <p className="text-xs text-gray-400">Score: {skill.teacherId.trustScore}</p>
          </div>
          {/* Trust badge */}
          <span className={`trust-badge ${
            trustLevel === getTrustLevel(0) ? 'badge-l0' :
            trustLevel.label === 'Learner' ? 'badge-l1' :
            trustLevel.label === 'Skilled' ? 'badge-l2' :
            trustLevel.label === 'Expert' ? 'badge-l3' : 'badge-l4'
          }`}>
            {trustLevel.label}
          </span>
        </div>
      )}

      {/* Book button */}
      {!isOwner && (
        <button
          onClick={() => onBook && onBook(skill)}
          className="btn-gradient w-full text-sm py-2.5"
        >
          Book Session
        </button>
      )}
      {isOwner && (
        <div className="text-center text-xs text-gray-500 py-2">Your skill listing</div>
      )}
    </div>
  );
};

export default SkillCard;
