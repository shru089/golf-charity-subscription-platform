/**
 * Draw Engine — Core logic for generating and matching draw numbers
 * 
 * Supports:
 *   - Random generation (standard lottery-style)
 *   - Algorithmic generation (weighted by user score frequency)
 *
 * Scoring is in Stableford format: values 1–45
 * Draw consists of 5 unique numbers from 1–45
 */

/**
 * Generate 5 unique random numbers in range 1–45
 */
const generateRandomDraw = () => {
  const numbers = new Set();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return [...numbers].sort((a, b) => a - b);
};

/**
 * Generate draw using weighted algorithm based on score frequency
 * Numbers that appear less frequently in user scores get higher weight (rare scores win!)
 * @param {number[]} allUserScores – flat array of all user score values
 */
const generateAlgorithmicDraw = (allUserScores) => {
  if (!allUserScores || allUserScores.length === 0) {
    return generateRandomDraw();
  }

  // Count frequency of each score (1–45)
  const frequency = {};
  for (let i = 1; i <= 45; i++) frequency[i] = 0;
  allUserScores.forEach((s) => { if (s >= 1 && s <= 45) frequency[s]++; });

  // Invert frequency to create weights (less frequent = higher weight)
  const maxFreq = Math.max(...Object.values(frequency)) + 1;
  const weights = {};
  for (let i = 1; i <= 45; i++) {
    weights[i] = maxFreq - frequency[i];
  }

  // Weighted random selection without replacement
  const selected = new Set();
  while (selected.size < 5) {
    const pool = [];
    for (let i = 1; i <= 45; i++) {
      if (!selected.has(i)) {
        for (let w = 0; w < weights[i]; w++) pool.push(i);
      }
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    selected.add(pick);
  }

  return [...selected].sort((a, b) => a - b);
};

/**
 * Calculate matches between user scores and draw numbers
 * @param {number[]} userScores – user's 5 latest scores
 * @param {number[]} drawNumbers – the 5 draw numbers
 * @returns {{ matchCount: number, matchedNumbers: number[] }}
 */
const calculateMatches = (userScores, drawNumbers) => {
  const drawSet = new Set(drawNumbers);
  const matchedNumbers = userScores.filter((s) => drawSet.has(s));
  return {
    matchCount: matchedNumbers.length,
    matchedNumbers,
  };
};

/**
 * Calculate prize pool distribution from total pool amount
 * @param {number} totalPool
 * @param {number} jackpotCarryOver – previous jackpot amount (if no 5-match last month)
 * @returns {{ fiveMatch, fourMatch, threeMatch, jackpotTotal }}
 */
const calculatePrizePool = (totalPool, jackpotCarryOver = 0) => {
  const jackpotTotal = totalPool * 0.4 + jackpotCarryOver;
  return {
    fiveMatch: jackpotTotal,
    fourMatch: totalPool * 0.35,
    threeMatch: totalPool * 0.25,
    jackpotTotal,
  };
};

/**
 * Calculate subscription-based prize pool from active subscribers
 * Monthly: £15/month, Yearly: £150/year (£12.50/month effective)
 * Prize pool = subscription revenue (charity + platform fees reduce this in real scenario)
 * For simplicity: 50% of subscription revenue goes to prize pool
 */
const calculatePoolFromSubscribers = (monthlyCount, yearlyCount) => {
  const monthlyRevenue = monthlyCount * 15;
  const yearlyRevenue = yearlyCount * (150 / 12); // monthly equivalent
  return (monthlyRevenue + yearlyRevenue) * 0.5;
};

/**
 * Distribute prize among winners of same tier
 * @param {number} tierPool
 * @param {number} winnerCount
 * @returns {number} prize per winner
 */
const distributePrize = (tierPool, winnerCount) => {
  if (winnerCount === 0) return 0;
  return parseFloat((tierPool / winnerCount).toFixed(2));
};

module.exports = {
  generateRandomDraw,
  generateAlgorithmicDraw,
  calculateMatches,
  calculatePrizePool,
  calculatePoolFromSubscribers,
  distributePrize,
};
