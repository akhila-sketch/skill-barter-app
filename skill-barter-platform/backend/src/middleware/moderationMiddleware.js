const { moderateContent } = require('../services/moderationService');

// Content moderation middleware for chat messages
const moderateMessage = (req, res, next) => {
  const { message } = req.body;

  if (!message) return next();

  const result = moderateContent(message);

  if (result.blocked) {
    return res.status(400).json({
      success: false,
      message: '⚠️ Your message was blocked due to content moderation.',
      reason: result.reason,
    });
  }

  next();
};

module.exports = { moderateMessage };
