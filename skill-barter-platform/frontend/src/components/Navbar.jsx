import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, Search } from 'lucide-react';

const pageTitles = {
  '/dashboard': 'Command Center',
  '/skills': 'Skills Marketplace',
  '/sessions': 'Sessions',
  '/chat': 'Chat',
  '/session-history': 'Session History',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

const Navbar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const title = pageTitles[location.pathname] || 'Skill Barter';

  return (
    <header className="sticky top-0 z-20 bg-dark-800/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between lg:ml-0">
      <div className="flex items-center gap-4">
        {/* Spacer for mobile menu button */}
        <div className="w-8 lg:w-0" />
        <h2 className="text-xl font-bold text-white">{title}</h2>
      </div>

      <div className="flex items-center gap-3">
        {/* Trust score badge */}
        {user && (
          <div className="hidden sm:flex items-center gap-2 glass-card px-3 py-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-xs text-gray-300 font-medium">
              Trust: <span className="text-white font-bold">{user.trustScore}</span>
            </span>
          </div>
        )}

        {/* Notification bell */}
        <button className="glass-card p-2.5 hover:bg-white/15 transition-colors relative">
          <Bell className="w-5 h-5 text-gray-300" />
        </button>

        {/* Profile avatar */}
        {user && (
          <button
            onClick={() => navigate('/profile')}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center overflow-hidden hover:scale-105 transition-transform"
          >
            {user.profileImage ? (
              <img src={user.profileImage} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-bold text-sm">
                {user.name?.charAt(0)?.toUpperCase()}
              </span>
            )}
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
