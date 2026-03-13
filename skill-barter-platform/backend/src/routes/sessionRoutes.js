const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createSession,
  getSessions,
  updateSession,
  getSessionHistory,
} = require('../controllers/sessionController');

// GET /api/sessions/history – must come before /:id
router.get('/history', protect, getSessionHistory);

// GET /api/sessions
router.get('/', protect, getSessions);

// POST /api/sessions
router.post('/', protect, createSession);

// PUT /api/sessions/:id
router.put('/:id', protect, updateSession);

module.exports = router;
