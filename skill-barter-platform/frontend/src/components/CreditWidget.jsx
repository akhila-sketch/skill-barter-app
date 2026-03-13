import { Zap, TrendingUp, TrendingDown } from 'lucide-react';

const CreditWidget = ({ credits = 0 }) => {
  return (
    <div className="stat-card">
      <div className="flex items-center gap-2 mb-2">
        <Zap className="w-5 h-5 text-amber-400" />
        <span className="text-sm font-semibold text-gray-300">Credits</span>
      </div>

      <p className="text-4xl font-black text-amber-400">{credits}</p>
      <p className="text-xs text-gray-500">barter credits</p>

      {/* Earn/spend info */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Teach session</span>
          </div>
          <span className="font-semibold text-emerald-400">+2 credits</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-red-400">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Learn session</span>
          </div>
          <span className="font-semibold text-red-400">-1 credit</span>
        </div>
      </div>
    </div>
  );
};

export default CreditWidget;
