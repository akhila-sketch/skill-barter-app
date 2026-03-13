const User = require('../models/User');
const { getTrustLevel } = require('../services/trustScoreService');

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: 'User not found.' });
    }

    const trustLevel = getTrustLevel(user.trustScore);

    res.status(200).json({
      success: true,
      user: {
        ...user.toJSON(),
        trustLevel,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's own profile
// @route   GET /api/users/me
// @access  Private
const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    const trustLevel = getTrustLevel(user.trustScore);

    res.status(200).json({
      success: true,
      user: {
        ...user.toJSON(),
        trustLevel,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/update
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      bio,
      phone,
      skillsOffered,
      skillsWanted,
      privacySettings,
      notificationSettings,
    } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;
    if (phone !== undefined) updateData.phone = phone;
    if (skillsOffered) updateData.skillsOffered = skillsOffered;
    if (skillsWanted) updateData.skillsWanted = skillsWanted;
    if (privacySettings) updateData.privacySettings = privacySettings;
    if (notificationSettings) updateData.notificationSettings = notificationSettings;

    // Handle profile image upload
    if (req.file) {
      updateData.profileImage = `/uploads/profileImages/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const trustLevel = getTrustLevel(user.trustScore);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: { ...user.toJSON(), trustLevel },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ success: false, message: 'Current and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = newPassword; // Will be hashed by pre-save hook
    await user.save();

    res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Search users (for skill browsing)
// @route   GET /api/users/search?q=...
// @access  Private
const searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query;
    const query = q
      ? {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { skillsOffered: { $regex: q, $options: 'i' } },
          ],
          'privacySettings.hideFromSearch': { $ne: true },
        }
      : { 'privacySettings.hideFromSearch': { $ne: true } };

    const users = await User.find(query).select(
      'name profileImage bio skillsOffered trustScore credits sessionsCompleted verificationStatus'
    );

    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserById, getMyProfile, updateProfile, changePassword, searchUsers };
