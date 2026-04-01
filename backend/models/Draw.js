const mongoose = require('mongoose');

const drawSchema = new mongoose.Schema(
  {
    drawNumbers: {
      type: [Number],
      required: true,
      validate: {
        validator: (arr) => arr.length === 5,
        message: 'Draw must have exactly 5 numbers',
      },
    },
    drawDate: {
      type: Date,
      default: Date.now,
    },
    month: Number, // 1-12
    year: Number,
    status: {
      type: String,
      enum: ['simulation', 'pending', 'published'],
      default: 'pending',
    },
    drawType: {
      type: String,
      enum: ['random', 'algorithmic'],
      default: 'random',
    },
    // Prize pool breakdown
    prizePool: {
      total: { type: Number, default: 0 },
      fiveMatch: { type: Number, default: 0 },  // 40%
      fourMatch: { type: Number, default: 0 },   // 35%
      threeMatch: { type: Number, default: 0 },  // 25%
    },
    // Jackpot carry-over (if no 5-match winner previous month)
    jackpotCarryOver: {
      type: Number,
      default: 0,
    },
    // Winners
    winners: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        userName: String,
        matchCount: { type: Number, enum: [3, 4, 5] },
        matchedNumbers: [Number],
        prizeAmount: Number,
        status: {
          type: String,
          enum: ['pending', 'verification', 'approved', 'paid', 'rejected'],
          default: 'pending',
        },
        proofUrl: String,
        verifiedAt: Date,
        paidAt: Date,
      },
    ],
    // Stats
    totalParticipants: { type: Number, default: 0 },
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Draw', drawSchema);
