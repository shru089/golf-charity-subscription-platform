const express = require('express');
const router = express.Router();
const {
  simulateDraw,
  publishDraw,
  runDraw,
  getResults,
  getLatestResult,
  getSimulations,
  deleteDraw,
} = require('../controllers/drawController');
const { protect, adminOnly } = require('../middleware/auth');

// Public
router.get('/results', getResults);
router.get('/latest', getLatestResult);

// Admin only
router.post('/simulate', protect, adminOnly, simulateDraw);
router.post('/run', protect, adminOnly, runDraw);
router.post('/publish/:drawId', protect, adminOnly, publishDraw);
router.get('/simulations', protect, adminOnly, getSimulations);
router.delete('/:drawId', protect, adminOnly, deleteDraw);

module.exports = router;
