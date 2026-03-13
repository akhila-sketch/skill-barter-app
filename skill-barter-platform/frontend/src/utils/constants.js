// API base URL – using Vite proxy
export const API_BASE = '/api';

// Trust levels configuration
export const TRUST_LEVELS = {
  L0: { label: 'Newcomer', color: '#6b7280', min: 0, max: 20, bg: 'badge-l0' },
  L1: { label: 'Learner', color: '#3b82f6', min: 21, max: 40, bg: 'badge-l1' },
  L2: { label: 'Skilled', color: '#10b981', min: 41, max: 60, bg: 'badge-l2' },
  L3: { label: 'Expert', color: '#f59e0b', min: 61, max: 80, bg: 'badge-l3' },
  L4: { label: 'Master', color: '#8b5cf6', min: 81, max: 100, bg: 'badge-l4' },
};

// Session statuses
export const SESSION_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REPORTED: 'reported',
};

// Skill categories
export const SKILL_CATEGORIES = [
  'Technology',
  'Design',
  'Music',
  'Language',
  'Business',
  'Science',
  'Arts',
  'Sports',
  'Cooking',
  'Other',
];

// Report reasons
export const REPORT_REASONS = [
  { value: 'abuse', label: 'Abuse' },
  { value: 'scam', label: 'Scam' },
  { value: 'fake_teaching', label: 'Fake Teaching' },
  { value: 'inappropriate_behavior', label: 'Inappropriate Behavior' },
];

// Local storage keys
export const TOKEN_KEY = 'skillbarter_token';
export const USER_KEY = 'skillbarter_user';
