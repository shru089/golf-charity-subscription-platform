const Draw = require('../models/Draw');
const User = require('../models/User');
const {
  generateRandomDraw,
  generateAlgorithmicDraw,
  calculateMatches,
  calculatePrizePool,
  calculatePoolFromSubscribers,
  distributePrize,
} = require('../utils/drawEngine');

/**
 * POST /api/draw/simulate
 * Run a simulation without publishing (admin only)
 */
const simulateDraw = async (req, res) => {
  try {
    const { drawType = 'random', month, year } = req.body;

    const now = new Date();
    const drawMonth = month || now.getMonth() + 1;
    const drawYear = year || now.getFullYear();

    // Get all active subscribers
    const subscribers = await User.find({
      isSubscribed: true,
      subscriptionStatus: 'active',
      'scores.0': { $exists: true }, // At least 1 score
    }).select('scores subscriptionPlan name email');

    const monthlyCount = subscribers.filter((u) => u.subscriptionPlan === 'monthly').length;
    const yearlyCount = subscribers.filter((u) => u.subscriptionPlan === 'yearly').length;

    // Generate draw numbers
    let drawNumbers;
    if (drawType === 'algorithmic') {
      const allScores = subscribers.flatMap((u) => u.scores.map((s) => s.value));
      drawNumbers = generateAlgorithmicDraw(allScores);
    } else {
      drawNumbers = generateRandomDraw();
    }

    // Calculate prize pool
    const totalPool = calculatePoolFromSubscribers(monthlyCount, yearlyCount);
    const previousDraw = await Draw.findOne({ status: 'published', 'winners.matchCount': 5 })
      .sort({ drawDate: -1 })
      .select('prizePool.fiveMatch');
    const jackpotCarryOver = previousDraw ? 0 : 0; // Real: check last unpaid jackpot

    const prizePool = calculatePrizePool(totalPool, jackpotCarryOver);

    // Find winners
    const winnersByTier = { 5: [], 4: [], 3: [] };
    subscribers.forEach((user) => {
      const userScoreValues = user.scores.map((s) => s.value);
      const { matchCount, matchedNumbers } = calculateMatches(userScoreValues, drawNumbers);
      if (matchCount >= 3) {
        winnersByTier[matchCount]?.push({
          userId: user._id,
          userName: user.name,
          matchCount,
          matchedNumbers,
          status: 'pending',
        });
      }
    });

    // Assign prize amounts
    const winners = [];
    [5, 4, 3].forEach((tier) => {
      const tierPool = tier === 5 ? prizePool.fiveMatch : tier === 4 ? prizePool.fourMatch : prizePool.threeMatch;
      const prizePerWinner = distributePrize(tierPool, winnersByTier[tier].length);
      winnersByTier[tier].forEach((w) => {
        winners.push({ ...w, prizeAmount: prizePerWinner });
      });
    });

    // Save as simulation
    const draw = await Draw.create({
      drawNumbers,
      drawDate: now,
      month: drawMonth,
      year: drawYear,
      status: 'simulation',
      drawType,
      prizePool: {
        total: totalPool,
        fiveMatch: prizePool.fiveMatch,
        fourMatch: prizePool.fourMatch,
        threeMatch: prizePool.threeMatch,
      },
      winners,
      totalParticipants: subscribers.length,
    });

    res.json({
      message: 'Draw simulation completed',
      draw,
      summary: {
        totalParticipants: subscribers.length,
        drawNumbers,
        prizePool: { total: totalPool, ...prizePool },
        winnerCounts: {
          fiveMatch: winnersByTier[5].length,
          fourMatch: winnersByTier[4].length,
          threeMatch: winnersByTier[3].length,
        },
      },
    });
  } catch (err) {
    console.error('Simulate draw error:', err);
    res.status(500).json({ message: 'Error running draw simulation' });
  }
};

/**
 * POST /api/draw/publish/:drawId
 * Publish a simulation result as official draw (admin only)
 */
const publishDraw = async (req, res) => {
  try {
    const { drawId } = req.params;
    const draw = await Draw.findById(drawId);

    if (!draw) return res.status(404).json({ message: 'Draw not found' });
    if (draw.status === 'published') return res.status(400).json({ message: 'Draw already published' });

    draw.status = 'published';
    await draw.save();

    // Update winners in user records
    for (const winner of draw.winners) {
      await User.findByIdAndUpdate(winner.userId, {
        $push: {
          'winnings.history': {
            drawId: draw._id,
            amount: winner.prizeAmount,
            matchCount: winner.matchCount,
            status: 'pending',
          },
        },
        $inc: {
          'winnings.total': 0, // Only increment on payout
        },
      });
    }

    res.json({
      message: 'Draw published successfully',
      draw,
    });
  } catch (err) {
    console.error('Publish draw error:', err);
    res.status(500).json({ message: 'Error publishing draw' });
  }
};

/**
 * POST /api/draw/run
 * Run a draw directly (skips simulation) — admin only
 */
const runDraw = async (req, res) => {
  req.body.status = 'direct';
  await simulateDraw(req, res);
};

/**
 * GET /api/draw/results
 * Get all published draws (paginated)
 */
const getResults = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const draws = await Draw.find({ status: 'published' })
      .sort({ drawDate: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('winners.userId', 'name email');

    const total = await Draw.countDocuments({ status: 'published' });

    res.json({ draws, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching results' });
  }
};

/**
 * GET /api/draw/latest
 * Get the most recent published draw
 */
const getLatestResult = async (req, res) => {
  try {
    const draw = await Draw.findOne({ status: 'published' })
      .sort({ drawDate: -1 })
      .populate('winners.userId', 'name');
    res.json({ draw });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching latest draw' });
  }
};

/**
 * GET /api/draw/simulations
 * Get all simulations (admin only)
 */
const getSimulations = async (req, res) => {
  try {
    const simulations = await Draw.find({ status: 'simulation' }).sort({ createdAt: -1 });
    res.json({ simulations });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching simulations' });
  }
};

/**
 * DELETE /api/draw/:drawId
 * Delete a simulation (admin only)
 */
const deleteDraw = async (req, res) => {
  try {
    const draw = await Draw.findById(req.params.drawId);
    if (!draw) return res.status(404).json({ message: 'Draw not found' });
    if (draw.status === 'published') return res.status(400).json({ message: 'Cannot delete published draw' });
    await draw.deleteOne();
    res.json({ message: 'Draw deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting draw' });
  }
};

module.exports = {
  simulateDraw,
  publishDraw,
  runDraw,
  getResults,
  getLatestResult,
  getSimulations,
  deleteDraw,
};
