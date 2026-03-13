const Report = require('../models/Report');
const Session = require('../models/Session');
const { onUserReported } = require('../services/trustScoreService');

// @desc    Create a report
// @route   POST /api/reports
// @access  Private
const createReport = async (req, res, next) => {
  try {
    const { reportedUserId, sessionId, reason, comment } = req.body;

    if (!reportedUserId || !sessionId || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Reported user, session ID, and reason are required.',
      });
    }

    // Cannot report yourself
    if (reportedUserId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot report yourself.',
      });
    }

    // Verify session exists and user was a participant
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    const isParticipant =
      session.teacherId.toString() === req.user._id.toString() ||
      session.learnerId.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'You can only report users from sessions you participated in.',
      });
    }

    // Screenshot upload
    let screenshotPath = '';
    if (req.file) {
      screenshotPath = `/uploads/${req.file.filename}`;
    }

    const report = await Report.create({
      reporterId: req.user._id,
      reportedUserId,
      sessionId,
      reason,
      comment: comment || '',
      screenshot: screenshotPath,
    });

    // Update session status to reported
    session.status = 'reported';
    await session.save();

    // Decrease reported user's trust score
    await onUserReported(reportedUserId);

    res.status(201).json({
      success: true,
      message: 'Report submitted. We will review it shortly.',
      report,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReport };
