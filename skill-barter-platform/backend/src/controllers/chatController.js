const Message = require('../models/Message');
const Session = require('../models/Session');
const { moderateContent } = require('../services/moderationService');

// @desc    Send a message in a session
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { sessionId, receiverId, message } = req.body;

    if (!sessionId || !receiverId || !message) {
      return res.status(400).json({
        success: false,
        message: 'Session ID, receiver ID, and message are required.',
      });
    }

    // Check if session exists and user is a participant
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    const isParticipant =
      session.teacherId.toString() === req.user._id.toString() ||
      session.learnerId.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'You are not part of this session.' });
    }

    // Content moderation check
    const moderationResult = moderateContent(message);
    if (moderationResult.blocked) {
      return res.status(400).json({
        success: false,
        message: '⚠️ Your message was blocked by content moderation.',
        reason: moderationResult.reason,
      });
    }

    // Save message
    const newMessage = await Message.create({
      senderId: req.user._id,
      receiverId,
      sessionId,
      message,
    });

    await newMessage.populate('senderId', 'name profileImage');

    res.status(201).json({ success: true, message: newMessage });
  } catch (error) {
    next(error);
  }
};

// @desc    Get messages for a session
// @route   GET /api/messages/:sessionId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    // Verify session access
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    const isParticipant =
      session.teacherId.toString() === req.user._id.toString() ||
      session.learnerId.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const messages = await Message.find({ sessionId, isBlocked: false })
      .populate('senderId', 'name profileImage')
      .sort({ timestamp: 1 });

    res.status(200).json({ success: true, messages });
  } catch (error) {
    next(error);
  }
};

module.exports = { sendMessage, getMessages };
