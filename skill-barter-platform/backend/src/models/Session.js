const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    learnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    scheduledTime: {
      type: Date,
      required: [true, 'Scheduled time is required'],
    },
    duration: {
      type: Number, // Duration in minutes
      default: 60,
    },
    status: {
      type: String,
      enum: ['scheduled', 'live', 'completed', 'cancelled', 'reported'],
      default: 'scheduled',
    },
    credits: {
      type: Number,
      required: true,
      default: 1,
    },
    // Store review/rating after completion
    review: {
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String },
      reviewedAt: { type: Date },
    },
    // Notes
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Session', sessionSchema);
