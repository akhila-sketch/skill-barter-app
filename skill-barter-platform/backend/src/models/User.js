const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      default: '',
    },
    profileImage: {
      type: String,
      default: '',
    },
    skillsOffered: [
      {
        type: String,
        trim: true,
      },
    ],
    skillsWanted: [
      {
        type: String,
        trim: true,
      },
    ],
    certificates: [
      {
        name: String,
        fileUrl: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    trustScore: {
      type: Number,
      default: 20,
      min: 0,
      max: 100,
    },
    credits: {
      type: Number,
      default: 10, // Start with 10 credits
    },
    sessionsCompleted: {
      type: Number,
      default: 0,
    },
    // Verification status
    verificationStatus: {
      idVerified: { type: Boolean, default: false },
      certificatesVerified: { type: Boolean, default: false },
    },
    // Privacy settings
    privacySettings: {
      showTrustScore: { type: Boolean, default: true },
      showCompletedSessions: { type: Boolean, default: true },
      showCertificates: { type: Boolean, default: true },
      hideFromSearch: { type: Boolean, default: false },
    },
    // Notification settings
    notificationSettings: {
      sessionRequests: { type: Boolean, default: true },
      sessionReminders: { type: Boolean, default: true },
      trustScoreUpdates: { type: Boolean, default: true },
      communityMessages: { type: Boolean, default: true },
      promotionalNotifications: { type: Boolean, default: false },
    },
    // Security settings
    securitySettings: {
      twoFactorEnabled: { type: Boolean, default: false },
      phoneVerified: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Get trust level from trust score
userSchema.methods.getTrustLevel = function () {
  if (this.trustScore <= 20) return 'L0';
  if (this.trustScore <= 40) return 'L1';
  if (this.trustScore <= 60) return 'L2';
  if (this.trustScore <= 80) return 'L3';
  return 'L4';
};

// Never return password in JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
