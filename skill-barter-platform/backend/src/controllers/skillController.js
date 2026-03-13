const Skill = require('../models/Skill');

// @desc    Create a new skill listing
// @route   POST /api/skills
// @access  Private
const createSkill = async (req, res, next) => {
  try {
    const { title, description, category, duration, creditsRequired } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and category are required.',
      });
    }

    const skill = await Skill.create({
      title,
      description,
      category,
      duration: duration || 60,
      creditsRequired: creditsRequired || 1,
      teacherId: req.user._id,
    });

    await skill.populate('teacherId', 'name profileImage trustScore');

    res.status(201).json({ success: true, message: 'Skill created!', skill });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active skills
// @route   GET /api/skills
// @access  Public
const getSkills = async (req, res, next) => {
  try {
    const { category, q } = req.query;
    const filter = { isActive: true };

    if (category && category !== 'All') filter.category = category;
    if (q) filter.title = { $regex: q, $options: 'i' };

    const skills = await Skill.find(filter)
      .populate('teacherId', 'name profileImage trustScore sessionsCompleted verificationStatus')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, skills });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skill by ID
// @route   GET /api/skills/:id
// @access  Public
const getSkillById = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id).populate(
      'teacherId',
      'name profileImage bio trustScore sessionsCompleted verificationStatus'
    );

    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill not found.' });
    }

    res.status(200).json({ success: true, skill });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skills posted by logged-in user
// @route   GET /api/skills/my
// @access  Private
const getMySkills = async (req, res, next) => {
  try {
    const skills = await Skill.find({ teacherId: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, skills });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a skill
// @route   DELETE /api/skills/:id
// @access  Private
const deleteSkill = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill not found.' });
    }

    if (skill.teacherId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    skill.isActive = false;
    await skill.save();

    res.status(200).json({ success: true, message: 'Skill removed.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createSkill, getSkills, getSkillById, getMySkills, deleteSkill };
