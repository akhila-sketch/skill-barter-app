const User = require('../models/User');

/**
 * Credits system:
 * Teaching session → +2 credits (for teacher)
 * Learning session → -1 credit (for learner)
 */

const CREDIT_CHANGES = {
  TEACH: 2,   // Teacher earns +2
  LEARN: -1,  // Learner spends -1
};

// Transfer credits when session completes
const processSessionCredits = async (teacherId, learnerId, credits) => {
  const teacher = await User.findById(teacherId);
  const learner = await User.findById(learnerId);

  if (!teacher || !learner) throw new Error('User not found');

  // Check if learner has enough credits
  if (learner.credits < credits) {
    throw new Error('Insufficient credits');
  }

  // Transfer credits
  teacher.credits += credits; // Teacher earns credits
  learner.credits -= credits; // Learner spends credits

  await teacher.save();
  await learner.save();

  console.log(
    `💰 Credits transferred: Teacher ${teacher.name} +${credits}, Learner ${learner.name} -${credits}`
  );

  return { teacherCredits: teacher.credits, learnerCredits: learner.credits };
};

// Check if user has enough credits
const hasEnoughCredits = async (userId, amount) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');
  return user.credits >= amount;
};

// Get credit balance
const getCreditBalance = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');
  return user.credits;
};

module.exports = {
  processSessionCredits,
  hasEnoughCredits,
  getCreditBalance,
  CREDIT_CHANGES,
};
