import { TRUST_LEVELS } from './constants';

// Get trust level info from score
export const getTrustLevel = (score) => {
  if (score <= 20) return TRUST_LEVELS.L0;
  if (score <= 40) return TRUST_LEVELS.L1;
  if (score <= 60) return TRUST_LEVELS.L2;
  if (score <= 80) return TRUST_LEVELS.L3;
  return TRUST_LEVELS.L4;
};

// Format a date to a readable string
export const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Format relative time (e.g., "3 hours ago")
export const formatRelativeTime = (dateStr) => {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now - date;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

// Countdown to a future date
export const getCountdown = (dateStr) => {
  const target = new Date(dateStr);
  const now = new Date();
  const diff = target - now;

  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  return { days, hours, minutes, seconds, expired: false };
};

// Get profile image URL
export const getProfileImageUrl = (profileImage) => {
  if (!profileImage) return null;
  if (profileImage.startsWith('http')) return profileImage;
  return profileImage;
};

// Truncate long text
export const truncate = (text, maxLength = 100) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

// Get status badge color
export const getStatusColor = (status) => {
  const colors = {
    scheduled: 'text-blue-400 bg-blue-900/40',
    live: 'text-green-400 bg-green-900/40 animate-pulse',
    completed: 'text-emerald-400 bg-emerald-900/40',
    cancelled: 'text-red-400 bg-red-900/40',
    reported: 'text-orange-400 bg-orange-900/40',
  };
  return colors[status] || 'text-gray-400 bg-gray-900/40';
};
