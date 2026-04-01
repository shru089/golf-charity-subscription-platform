const User = require('../models/User');

/**
 * GET /api/user/profile
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('charity', 'name logo slug description category');
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * PUT /api/user/profile
 */
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    await user.save();
    res.json({ message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/user/subscribe
 * Mock subscription — in prod, integrate Stripe webhooks
 */
const subscribe = async (req, res) => {
  try {
    const { plan } = req.body; // 'monthly' | 'yearly'
    if (!['monthly', 'yearly'].includes(plan)) {
      return res.status(400).json({ message: 'Invalid plan. Choose monthly or yearly.' });
    }

    const user = await User.findById(req.user._id);
    const now = new Date();
    const endDate = new Date(now);

    if (plan === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    user.isSubscribed = true;
    user.subscriptionPlan = plan;
    user.subscriptionStart = now;
    user.subscriptionEnd = endDate;
    user.subscriptionStatus = 'active';

    await user.save();

    res.json({
      message: `Successfully subscribed to ${plan} plan`,
      subscriptionEnd: user.subscriptionEnd,
      plan: user.subscriptionPlan,
    });
  } catch (err) {
    res.status(500).json({ message: 'Subscription error' });
  }
};

/**
 * POST /api/user/cancel-subscription
 */
const cancelSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.subscriptionStatus = 'cancelled';
    user.isSubscribed = false;
    await user.save();
    res.json({ message: 'Subscription cancelled' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * POST /api/user/scores
 * Add a new score (rolling 5-score logic)
 */
const addScore = async (req, res) => {
  try {
    const { value, date } = req.body;

    if (!value || value < 1 || value > 45) {
      return res.status(400).json({ message: 'Score must be between 1 and 45 (Stableford format)' });
    }

    const scoreDate = date ? new Date(date) : new Date();
    if (isNaN(scoreDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date provided' });
    }

    const user = await User.findById(req.user._id);
    user.addScore(Number(value), scoreDate);
    await user.save();

    res.json({
      message: 'Score added successfully',
      scores: user.scores,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error adding score' });
  }
};

/**
 * PUT /api/user/scores/:scoreId
 * Edit a specific score
 */
const editScore = async (req, res) => {
  try {
    const { scoreId } = req.params;
    const { value, date } = req.body;

    if (value && (value < 1 || value > 45)) {
      return res.status(400).json({ message: 'Score must be between 1 and 45' });
    }

    const user = await User.findById(req.user._id);
    const scoreIndex = user.scores.findIndex((s) => s._id.toString() === scoreId);

    if (scoreIndex === -1) {
      return res.status(404).json({ message: 'Score not found' });
    }

    if (value) user.scores[scoreIndex].value = Number(value);
    if (date) user.scores[scoreIndex].date = new Date(date);

    await user.save();

    res.json({ message: 'Score updated', scores: user.scores });
  } catch (err) {
    res.status(500).json({ message: 'Error updating score' });
  }
};

/**
 * DELETE /api/user/scores/:scoreId
 */
const deleteScore = async (req, res) => {
  try {
    const { scoreId } = req.params;
    const user = await User.findById(req.user._id);

    user.scores = user.scores.filter((s) => s._id.toString() !== scoreId);
    await user.save();

    res.json({ message: 'Score deleted', scores: user.scores });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting score' });
  }
};

/**
 * GET /api/user/scores
 */
const getScores = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('scores');
    res.json({ scores: user.scores });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching scores' });
  }
};

/**
 * PUT /api/user/charity
 * Select or update charity and contribution percentage
 */
const updateCharity = async (req, res) => {
  try {
    const { charityId, charityPercentage } = req.body;
    const user = await User.findById(req.user._id);

    if (charityId) user.charity = charityId;
    if (charityPercentage) {
      if (charityPercentage < 10 || charityPercentage > 100) {
        return res.status(400).json({ message: 'Charity percentage must be between 10% and 100%' });
      }
      user.charityPercentage = charityPercentage;
    }

    await user.save();
    await user.populate('charity', 'name logo slug');
    res.json({ message: 'Charity preferences updated', charity: user.charity, charityPercentage: user.charityPercentage });
  } catch (err) {
    res.status(500).json({ message: 'Error updating charity' });
  }
};

/**
 * GET /api/user/winnings
 */
const getWinnings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('winnings');
    res.json({ winnings: user.winnings });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching winnings' });
  }
};

/**
 * POST /api/user/winnings/:winningId/proof
 * Upload proof for a winning (base64 or URL — in prod use S3/Cloudinary)
 */
const uploadWinningProof = async (req, res) => {
  try {
    const { winningId } = req.params;
    const { proofUrl } = req.body;

    const user = await User.findById(req.user._id);
    const winning = user.winnings.history.find((w) => w._id.toString() === winningId);

    if (!winning) {
      return res.status(404).json({ message: 'Winning record not found' });
    }

    winning.proofUrl = proofUrl;
    winning.status = 'verification';
    await user.save();

    res.json({ message: 'Proof uploaded. Awaiting admin verification.', winning });
  } catch (err) {
    res.status(500).json({ message: 'Error uploading proof' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  subscribe,
  cancelSubscription,
  addScore,
  editScore,
  deleteScore,
  getScores,
  updateCharity,
  getWinnings,
  uploadWinningProof,
};
