const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createSkill,
  getSkills,
  getSkillById,
  getMySkills,
  deleteSkill,
} = require('../controllers/skillController');

// GET /api/skills/my – must come before /:id
router.get('/my', protect, getMySkills);

// GET /api/skills
router.get('/', getSkills);

// POST /api/skills
router.post('/', protect, createSkill);

// GET /api/skills/:id
router.get('/:id', getSkillById);

// DELETE /api/skills/:id
router.delete('/:id', protect, deleteSkill);

module.exports = router;
