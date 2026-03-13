const { detectSpam } = require('./spamDetectionService');

/**
 * Moderate content before allowing it
 * Returns { blocked: boolean, reason: string }
 */
const moderateContent = (content) => {
  return detectSpam(content);
};

module.exports = { moderateContent };
