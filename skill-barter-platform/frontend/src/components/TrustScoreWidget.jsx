import { Shield } from 'lucide-react';
import { getTrustLevel } from '../utils/helpers';

const TrustScoreWidget = ({ score = 0 }) => {
  const trustInfo = getTrustLevel(score);
  const percentage = Math.min(100, Math.max(0, score));

  // Color gradient based on level
  const barColors = {
    Newcomer: 'from-gray-500 to-gray-400',
    Learner: 'from-blue-600 to-blue-400',
    Skilled: 'from-emerald-600 to-emerald-400',
    Expert: 'from-amber-600 to-amber-400',
    Master: 'from-purple-600 to-violet-400',
  };

  const barClass = barColors[trustInfo.label] || barColors.Newcomer;

  const levels = ['L0', 'L1', 'L2', 'L3', 'L4'];

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary-400" />
          <span className="text-sm font-semibold text-gray-300">Trust Score</span>
        </div>
        <span className={`trust-badge badge-l${levels.indexOf(trustInfo.level)}`}>
          {trustInfo.level} · {trustInfo.label}
        </span>
      </div>

      {/* Score number */}
      <p className="text-4xl font-black text-white">{score}</p>
      <p className="text-xs text-gray-500">out of 100</p>

      {/* Progress bar */}
      <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${barClass} rounded-full transition-all duration-700`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Level markers */}
      <div className="flex justify-between mt-1">
        {['L0', 'L1', 'L2', 'L3', 'L4'].map((l) => (
          <span key={l} className={`text-[10px] font-medium ${trustInfo.level === l ? 'text-white' : 'text-gray-600'}`}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TrustScoreWidget;
