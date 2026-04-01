const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const scoreSchema = new mongoose.Schema({
  value: {
    type: Number,
    required: true,
    min: 1,
    max: 45,
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
}, { _id: true });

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
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    // Subscription details
    isSubscribed: {
      type: Boolean,
      default: false,
    },
    subscriptionPlan: {
      type: String,
      enum: ['monthly', 'yearly', null],
      default: null,
    },
    subscriptionStart: Date,
    subscriptionEnd: Date,
    subscriptionStatus: {
      type: String,
      enum: ['active', 'inactive', 'cancelled', 'lapsed'],
      default: 'inactive',
    },
    stripeCustomerId: String,
    // Charity
    charity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Charity',
      default: null,
    },
    charityPercentage: {
      type: Number,
      default: 10,
      min: 10,
      max: 100,
    },
    // Golf Scores - max 5 rolling
    scores: {
      type: [scoreSchema],
      default: [],
      validate: {
        validator: function (arr) {
          return arr.length <= 5;
        },
        message: 'Cannot have more than 5 scores',
      },
    },
    // Winnings
    winnings: {
      total: { type: Number, default: 0 },
      history: [
        {
          drawId: mongoose.Schema.Types.ObjectId,
          amount: Number,
          matchCount: Number,
          status: {
            type: String,
            enum: ['pending', 'verification', 'approved', 'paid', 'rejected'],
            default: 'pending',
          },
          proofUrl: String,
          createdAt: { type: Date, default: Date.now },
        },
      ],
    },
    // Avatar/profile
    avatar: String,
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Add score with rolling 5-score logic
userSchema.methods.addScore = function (value, date) {
  const newScore = { value, date: date || new Date() };
  this.scores.unshift(newScore); // Add to front
  if (this.scores.length > 5) {
    this.scores = this.scores.slice(0, 5); // Keep only 5
  }
};

// Get subscription price
userSchema.virtual('subscriptionPrice').get(function () {
  if (this.subscriptionPlan === 'monthly') return 15;
  if (this.subscriptionPlan === 'yearly') return 150;
  return 0;
});

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
