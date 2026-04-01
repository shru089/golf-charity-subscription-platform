const User = require('../models/User');
const Draw = require('../models/Draw');
const Charity = require('../models/Charity');

/**
 * GET /api/admin/stats
 * Dashboard overview stats
 */
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const activeSubscribers = await User.countDocuments({ isSubscribed: true, subscriptionStatus: 'active' });
    const monthlySubscribers = await User.countDocuments({ subscriptionPlan: 'monthly', subscriptionStatus: 'active' });
    const yearlySubscribers = await User.countDocuments({ subscriptionPlan: 'yearly', subscriptionStatus: 'active' });

    const totalDraws = await Draw.countDocuments({ status: 'published' });
    const totalCharities = await Charity.countDocuments({ isActive: true });

    // Total prize pool distributed
    const draws = await Draw.find({ status: 'published' }).select('prizePool');
    const totalPrizePool = draws.reduce((sum, d) => sum + (d.prizePool?.total || 0), 0);

    // Total charity contributions
    const charityUsers = await User.find({ isSubscribed: true }).select('subscriptionPlan charityPercentage');
    const totalCharityContributions = charityUsers.reduce((sum, u) => {
      const monthlyEquivalent = u.subscriptionPlan === 'yearly' ? 12.5 : 15;
      return sum + (monthlyEquivalent * (u.charityPercentage / 100));
    }, 0);

    // Winners pending verification
    const pendingVerifications = await User.countDocuments({
      'winnings.history.status': 'verification',
    });

    res.json({
      totalUsers,
      activeSubscribers,
      monthlySubscribers,
      yearlySubscribers,
      totalDraws,
      totalCharities,
      totalPrizePool: parseFloat(totalPrizePool.toFixed(2)),
      totalCharityContributions: parseFloat(totalCharityContributions.toFixed(2)),
      pendingVerifications,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ message: 'Error fetching stats' });
  }
};

/**
 * GET /api/admin/users
 * List all users with pagination and search
 */
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';

    const query = { role: 'user' };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .populate('charity', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users' });
  }
};

/**
 * GET /api/admin/users/:id
 * Get individual user
 */
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').populate('charity', 'name logo');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching user' });
  }
};

/**
 * PUT /api/admin/users/:id
 * Update user (admin can edit name, subscription, scores, etc.)
 */
const updateUser = async (req, res) => {
  try {
    const { name, isSubscribed, subscriptionPlan, subscriptionStatus } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (typeof isSubscribed !== 'undefined') user.isSubscribed = isSubscribed;
    if (subscriptionPlan) user.subscriptionPlan = subscriptionPlan;
    if (subscriptionStatus) user.subscriptionStatus = subscriptionStatus;

    await user.save();
    res.json({ message: 'User updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Error updating user' });
  }
};

/**
 * PUT /api/admin/users/:id/scores
 * Admin: edit a user's scores
 */
const editUserScores = async (req, res) => {
  try {
    const { scores } = req.body; // Array of { value, date }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Validate scores
    for (const s of scores) {
      if (s.value < 1 || s.value > 45) {
        return res.status(400).json({ message: `Score ${s.value} is out of valid range (1–45)` });
      }
    }

    user.scores = scores.slice(0, 5).map((s) => ({ value: s.value, date: new Date(s.date) }));
    await user.save();

    res.json({ message: 'Scores updated', scores: user.scores });
  } catch (err) {
    res.status(500).json({ message: 'Error updating scores' });
  }
};

/**
 * GET /api/admin/winners
 * All winners across all draws
 */
const getWinners = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { status: 'published' };

    const draws = await Draw.find(query)
      .sort({ drawDate: -1 })
      .populate('winners.userId', 'name email');

    let allWinners = [];
    draws.forEach((draw) => {
      draw.winners.forEach((winner) => {
        if (!status || winner.status === status) {
          allWinners.push({
            ...winner.toObject(),
            drawId: draw._id,
            drawDate: draw.drawDate,
            drawNumbers: draw.drawNumbers,
          });
        }
      });
    });

    res.json({ winners: allWinners });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching winners' });
  }
};

/**
 * PUT /api/admin/winners/:drawId/:winnerId/verify
 * Verify or reject winner proof
 */
const verifyWinner = async (req, res) => {
  try {
    const { drawId, winnerId } = req.params;
    const { action } = req.body; // 'approve' | 'reject'

    const draw = await Draw.findById(drawId);
    if (!draw) return res.status(404).json({ message: 'Draw not found' });

    const winner = draw.winners.id(winnerId);
    if (!winner) return res.status(404).json({ message: 'Winner not found' });

    winner.status = action === 'approve' ? 'approved' : 'rejected';
    winner.verifiedAt = new Date();
    await draw.save();

    // Update user's winning history
    if (action === 'approve') {
      await User.updateOne(
        { _id: winner.userId, 'winnings.history.drawId': drawId },
        { $set: { 'winnings.history.$.status': 'approved' } }
      );
    }

    res.json({ message: `Winner ${action}d successfully` });
  } catch (err) {
    res.status(500).json({ message: 'Error verifying winner' });
  }
};

/**
 * PUT /api/admin/winners/:drawId/:winnerId/pay
 * Mark winner as paid
 */
const markAsPaid = async (req, res) => {
  try {
    const { drawId, winnerId } = req.params;
    const draw = await Draw.findById(drawId);
    if (!draw) return res.status(404).json({ message: 'Draw not found' });

    const winner = draw.winners.id(winnerId);
    if (!winner) return res.status(404).json({ message: 'Winner not found' });

    winner.status = 'paid';
    winner.paidAt = new Date();
    await draw.save();

    // Update user's total winnings
    await User.updateOne(
      { _id: winner.userId, 'winnings.history.drawId': drawId },
      {
        $set: { 'winnings.history.$.status': 'paid' },
        $inc: { 'winnings.total': winner.prizeAmount },
      }
    );

    res.json({ message: 'Winner marked as paid' });
  } catch (err) {
    res.status(500).json({ message: 'Error marking as paid' });
  }
};

module.exports = {
  getStats,
  getUsers,
  getUser,
  updateUser,
  editUserScores,
  getWinners,
  verifyWinner,
  markAsPaid,
};
