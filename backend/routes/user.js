const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

router.post('/subscribe', protect, subscribe);
router.post('/cancel-subscription', protect, cancelSubscription);

router.get('/scores', protect, getScores);
router.post('/scores', protect, addScore);
router.put('/scores/:scoreId', protect, editScore);
router.delete('/scores/:scoreId', protect, deleteScore);

router.put('/charity', protect, updateCharity);

router.get('/winnings', protect, getWinnings);
router.post('/winnings/:winningId/proof', protect, uploadWinningProof);

module.exports = router;
