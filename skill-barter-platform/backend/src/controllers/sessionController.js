const Session = require('../models/Session');
const Skill = require('../models/Skill');
const User = require('../models/User');
const { processSessionCredits } = require('../services/creditService');
const { onSessionCompleted, onSessionCancelled } = require('../services/trustScoreService');

// @desc    Create a new session (schedule)
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res, next) => {
  try {
    const { skillId, scheduledTime, notes } = req.body;

    if (!skillId || !scheduledTime) {
      return res.status(400).json({
        success: false,
        message: 'Skill ID and scheduled time are required.',
      });
    }

    // Get skill info
    const skill = await Skill.findById(skillId);
    if (!skill || !skill.isActive) {
      return res.status(404).json({ success: false, message: 'Skill not found.' });
    }

    // Learner can't be the teacher
    if (skill.teacherId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot book a session for your own skill.',
      });
    }

    // Check learner has enough credits
    const learner = await User.findById(req.user._id);
    if (learner.credits < skill.creditsRequired) {
      return res.status(400).json({
        success: false,
        message: `Insufficient credits. You need ${skill.creditsRequired} credits.`,
      });
    }

    const session = await Session.create({
      teacherId: skill.teacherId,
      learnerId: req.user._id,
      skillId,
      scheduledTime: new Date(scheduledTime),
      duration: skill.duration,
      credits: skill.creditsRequired,
      notes: notes || '',
    });

    await session.populate([
      { path: 'teacherId', select: 'name profileImage trustScore' },
      { path: 'learnerId', select: 'name profileImage trustScore' },
      { path: 'skillId', select: 'title category duration creditsRequired' },
    ]);

    res.status(201).json({ success: true, message: 'Session scheduled!', session });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sessions for logged-in user
// @route   GET /api/sessions
// @access  Private
const getSessions = async (req, res, next) => {
  try {
    const { status } = req.query;
    const userId = req.user._id;

    const filter = {
      $or: [{ teacherId: userId }, { learnerId: userId }],
    };

    if (status) filter.status = status;

    const sessions = await Session.find(filter)
      .populate('teacherId', 'name profileImage trustScore')
      .populate('learnerId', 'name profileImage trustScore')
      .populate('skillId', 'title category duration creditsRequired')
      .sort({ scheduledTime: 1 });

    res.status(200).json({ success: true, sessions });
  } catch (error) {
    next(error);
  }
};

// @desc    Update session status
// @route   PUT /api/sessions/:id
// @access  Private
const updateSession = async (req, res, next) => {
  try {
    const { status, rating, comment } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    // Check user is involved in this session
    const isParticipant =
      session.teacherId.toString() === req.user._id.toString() ||
      session.learnerId.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // Handle completion: transfer credits and update trust score
    if (status === 'completed' && session.status !== 'completed') {
      try {
        await processSessionCredits(session.teacherId, session.learnerId, session.credits);
        await onSessionCompleted(session.teacherId, session.learnerId);

        // Increment sessions completed for both users
        await User.findByIdAndUpdate(session.teacherId, { $inc: { sessionsCompleted: 1 } });
        await User.findByIdAndUpdate(session.learnerId, { $inc: { sessionsCompleted: 1 } });
      } catch (creditError) {
        console.error('Credit processing error:', creditError.message);
      }

      // Save review if provided
      if (rating) {
        session.review = { rating, comment: comment || '', reviewedAt: new Date() };
      }
    }

    // Handle cancellation: update trust score
    if (status === 'cancelled' && session.status !== 'cancelled') {
      await onSessionCancelled(req.user._id);
    }

    session.status = status || session.status;
    await session.save();

    await session.populate([
      { path: 'teacherId', select: 'name profileImage trustScore credits' },
      { path: 'learnerId', select: 'name profileImage trustScore credits' },
      { path: 'skillId', select: 'title category' },
    ]);

    res.status(200).json({ success: true, message: 'Session updated.', session });
  } catch (error) {
    next(error);
  }
};

// @desc    Get session history (completed/cancelled sessions)
// @route   GET /api/sessions/history
// @access  Private
const getSessionHistory = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const sessions = await Session.find({
      $or: [{ teacherId: userId }, { learnerId: userId }],
      status: { $in: ['completed', 'cancelled', 'reported'] },
    })
      .populate('teacherId', 'name profileImage')
      .populate('learnerId', 'name profileImage')
      .populate('skillId', 'title category')
      .sort({ updatedAt: -1 });

    res.status(200).json({ success: true, sessions });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSession, getSessions, updateSession, getSessionHistory };
