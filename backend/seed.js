/**
 * Seed script — populates the database with:
 * - 1 Admin user
 * - 2 Test users (with subscriptions and scores)
 * - 5 Charities
 * - 1 Published draw
 *
 * Run: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Charity = require('./models/Charity');
const Draw = require('./models/Draw');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/golf-charity');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Charity.deleteMany({});
    await Draw.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create charities
    const charities = await Charity.create([
      {
        name: 'Golf for Good',
        description: 'We use the power of golf to transform lives in underserved communities, providing youth programmes, mental health support, and career pathways through sport.',
        shortDescription: 'Transforming lives through golf',
        category: 'sports',
        logo: 'https://placehold.co/200x200/1a3a2e/ffffff?text=G4G',
        isFeatured: true,
        isActive: true,
        website: 'https://golfforgood.org',
        events: [
          {
            title: 'Charity Golf Day 2026',
            description: 'Annual golf day raising funds for youth programmes.',
            date: new Date('2026-06-15'),
            location: 'Royal Birkdale, Southport',
          },
        ],
      },
      {
        name: "Children's Hope Foundation",
        description: 'Providing healthcare, education, and nutrition to underprivileged children across the UK and Africa.',
        shortDescription: 'Hope for every child',
        category: 'health',
        logo: 'https://placehold.co/200x200/2e1a3a/ffffff?text=CHF',
        isFeatured: true,
        isActive: true,
        website: 'https://childrenshope.org',
      },
      {
        name: 'Green Planet Initiative',
        description: 'Reforestation and environmental conservation projects to combat climate change and protect biodiversity.',
        shortDescription: 'Protecting our planet',
        category: 'environment',
        logo: 'https://placehold.co/200x200/1a3a1a/ffffff?text=GPI',
        isActive: true,
      },
      {
        name: 'Veterans Support Network',
        description: 'Mental health, housing, and employment support for military veterans and their families.',
        shortDescription: 'Standing with those who served',
        category: 'community',
        logo: 'https://placehold.co/200x200/3a1a1a/ffffff?text=VSN',
        isActive: true,
      },
      {
        name: 'Education First',
        description: 'Scholarships, digital access, and mentorship programmes ensuring every young person can reach their potential.',
        shortDescription: 'Education changes everything',
        category: 'education',
        logo: 'https://placehold.co/200x200/1a2e3a/ffffff?text=EF',
        isActive: true,
      },
    ]);

    console.log('✅ Charities seeded');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@digitalheroes.co.in',
      password: 'Admin@2026',
      role: 'admin',
    });

    // Create test user 1
    const user1 = await User.create({
      name: 'James Wilson',
      email: 'james@test.com',
      password: 'Test@2026',
      role: 'user',
      isSubscribed: true,
      subscriptionPlan: 'monthly',
      subscriptionStatus: 'active',
      subscriptionStart: new Date(),
      subscriptionEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      charity: charities[0]._id,
      charityPercentage: 15,
      scores: [
        { value: 32, date: new Date('2026-03-28') },
        { value: 28, date: new Date('2026-03-21') },
        { value: 35, date: new Date('2026-03-14') },
        { value: 30, date: new Date('2026-03-07') },
        { value: 25, date: new Date('2026-02-28') },
      ],
    });

    // Create test user 2
    const user2 = await User.create({
      name: 'Sarah Thompson',
      email: 'sarah@test.com',
      password: 'Test@2026',
      role: 'user',
      isSubscribed: true,
      subscriptionPlan: 'yearly',
      subscriptionStatus: 'active',
      subscriptionStart: new Date(),
      subscriptionEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      charity: charities[1]._id,
      charityPercentage: 20,
      scores: [
        { value: 18, date: new Date('2026-03-29') },
        { value: 22, date: new Date('2026-03-22') },
        { value: 15, date: new Date('2026-03-15') },
        { value: 20, date: new Date('2026-03-08') },
        { value: 25, date: new Date('2026-03-01') },
      ],
    });

    console.log('✅ Users seeded');

    // Create a published draw
    const draw = await Draw.create({
      drawNumbers: [15, 22, 28, 32, 40],
      drawDate: new Date('2026-03-01'),
      month: 3,
      year: 2026,
      status: 'published',
      drawType: 'random',
      prizePool: {
        total: 500,
        fiveMatch: 200,
        fourMatch: 175,
        threeMatch: 125,
      },
      winners: [
        {
          userId: user1._id,
          userName: user1.name,
          matchCount: 3,
          matchedNumbers: [28, 32],
          prizeAmount: 125,
          status: 'pending',
        },
      ],
      totalParticipants: 2,
    });

    // Add winning to user1
    user1.winnings.history.push({
      drawId: draw._id,
      amount: 125,
      matchCount: 3,
      status: 'pending',
    });
    await user1.save();

    console.log('✅ Draw seeded');

    console.log('\n🎉 Seed complete!\n');
    console.log('--- Credentials ---');
    console.log('Admin:  admin@digitalheroes.co.in / Admin@2026');
    console.log('User 1: james@test.com / Test@2026');
    console.log('User 2: sarah@test.com / Test@2026');
    console.log('------------------\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
