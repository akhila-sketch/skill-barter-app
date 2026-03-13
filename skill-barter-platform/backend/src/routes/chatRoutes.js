const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { sendMessage, getMessages } = require('../controllers/chatController');

// POST /api/messages
router.post('/', protect, sendMessage);

// GET /api/messages/:sessionId
router.get('/:sessionId', protect, getMessages);

module.exports = router;
