import { Bell } from 'lucide-react';

const NotificationBell = ({ count = 0 }) => {
  return (
    <button className="relative glass-card p-2.5 hover:bg-white/15 transition-colors">
      <Bell className="w-5 h-5 text-gray-300" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  );
};

export default NotificationBell;
