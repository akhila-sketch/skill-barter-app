const User = require('../models/User');

/**
 * Trust score rules:
 * +5 for completing a session
 * +3 for positive review (4-5 stars)
 * +10 for identity verification
 * -5 for being reported
 * -3 for cancelling a session
 */

const TRUST_CHANGES = {
  SESSION_COMPLETED: 5,
  POSITIVE_REVIEW: 3,
  IDENTITY_VERIFIED: 10,
  REPORTED: -5,
  SESSION_CANCELLED: -3,
};

// Get trust level label from score
const getTrustLevel = (score) => {
  if (score <= 20) return { level: 'L0', label: 'Newcomer', color: '#6b7280' };
  if (score <= 40) return { level: 'L1', label: 'Learner', color: '#3b82f6' };
  if (score <= 60) return { level: 'L2', label: 'Skilled', color: '#10b981' };
  if (score <= 80) return { level: 'L3', label: 'Expert', color: '#f59e0b' };
  return { level: 'L4', label: 'Master', color: '#8b5cf6' };
};

// Update trust score for a user
const updateTrustScore = async (userId, change, reason) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  // Clamp score between 0 and 100
  user.trustScore = Math.min(100, Math.max(0, user.trustScore + change));
  await user.save();

  console.log(
    `📊 Trust score updated for ${user.name}: ${change > 0 ? '+' : ''}${change} (${reason}). New score: ${user.trustScore}`
  );

  return user.trustScore;
};

// Apply trust score when session completes
const onSessionCompleted = async (teacherId, learnerId) => {
  await updateTrustScore(teacherId, TRUST_CHANGES.SESSION_COMPLETED, 'Session completed (teacher)');
  await updateTrustScore(learnerId, TRUST_CHANGES.SESSION_COMPLETED, 'Session completed (learner)');
};

// Apply trust score when session cancelled
const onSessionCancelled = async (userId) => {
  await updateTrustScore(userId, TRUST_CHANGES.SESSION_CANCELLED, 'Session cancelled');
};

// Apply trust score when reported
const onUserReported = async (userId) => {
  await updateTrustScore(userId, TRUST_CHANGES.REPORTED, 'Reported by user');
};

// Apply trust score when identity verified
const onIdentityVerified = async (userId) => {
  await updateTrustScore(userId, TRUST_CHANGES.IDENTITY_VERIFIED, 'Identity verified');
};

module.exports = {
  getTrustLevel,
  updateTrustScore,
  onSessionCompleted,
  onSessionCancelled,
  onUserReported,
  onIdentityVerified,
  TRUST_CHANGES,
};
