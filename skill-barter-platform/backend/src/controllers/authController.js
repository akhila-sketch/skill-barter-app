const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { isValidEmail, isValidPassword } = require('../utils/validators');

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (!isValidEmail(email)) {
      return res
        .status(400)
        .json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (!isValidPassword(password)) {
      return res
        .status(400)
        .json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: 'An account with this email already exists.' });
    }

    // Create new user (password hashed via pre-save hook)
    const user = await User.create({ name, email, password, phone: phone || '' });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        bio: user.bio,
        profileImage: user.profileImage,
        skillsOffered: user.skillsOffered,
        skillsWanted: user.skillsWanted,
        trustScore: user.trustScore,
        credits: user.credits,
        sessionsCompleted: user.sessionsCompleted,
        verificationStatus: user.verificationStatus,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: 'Email and password are required.' });
    }

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid email or password.' });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: 'Invalid email or password.' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        bio: user.bio,
        profileImage: user.profileImage,
        skillsOffered: user.skillsOffered,
        skillsWanted: user.skillsWanted,
        trustScore: user.trustScore,
        credits: user.credits,
        sessionsCompleted: user.sessionsCompleted,
        verificationStatus: user.verificationStatus,
        privacySettings: user.privacySettings,
        notificationSettings: user.notificationSettings,
        securitySettings: user.securitySettings,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };
