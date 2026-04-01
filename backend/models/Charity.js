const mongoose = require('mongoose');

const charitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Charity name is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    shortDescription: String,
    category: {
      type: String,
      enum: ['health', 'education', 'environment', 'sports', 'community', 'animals', 'other'],
      default: 'other',
    },
    logo: String,
    images: [String],
    website: String,
    // Events / golf days
    events: [
      {
        title: String,
        description: String,
        date: Date,
        location: String,
        image: String,
      },
    ],
    // Stats
    totalReceived: { type: Number, default: 0 },
    donorCount: { type: Number, default: 0 },
    // Status
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    // Registration
    registrationNumber: String,
    contactEmail: String,
  },
  { timestamps: true }
);

// Auto-generate slug
charitySchema.pre('save', function (next) {
  if (this.isNew || this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  next();
});

module.exports = mongoose.model('Charity', charitySchema);
