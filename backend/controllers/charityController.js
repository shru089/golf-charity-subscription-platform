const Charity = require('../models/Charity');

/**
 * GET /api/charity
 * Get all active charities with search & filter
 */
const getCharities = async (req, res) => {
  try {
    const { search, category, featured } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;

    const charities = await Charity.find(query).sort({ isFeatured: -1, name: 1 });
    res.json({ charities });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching charities' });
  }
};

/**
 * GET /api/charity/:slug
 * Get individual charity by slug
 */
const getCharityBySlug = async (req, res) => {
  try {
    const charity = await Charity.findOne({ slug: req.params.slug, isActive: true });
    if (!charity) return res.status(404).json({ message: 'Charity not found' });
    res.json({ charity });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching charity' });
  }
};

/**
 * POST /api/charity — Admin only
 */
const createCharity = async (req, res) => {
  try {
    const charity = await Charity.create(req.body);
    res.status(201).json({ message: 'Charity created', charity });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Charity with this name already exists' });
    }
    res.status(500).json({ message: 'Error creating charity' });
  }
};

/**
 * PUT /api/charity/:id — Admin only
 */
const updateCharity = async (req, res) => {
  try {
    const charity = await Charity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!charity) return res.status(404).json({ message: 'Charity not found' });
    res.json({ message: 'Charity updated', charity });
  } catch (err) {
    res.status(500).json({ message: 'Error updating charity' });
  }
};

/**
 * DELETE /api/charity/:id — Admin only
 */
const deleteCharity = async (req, res) => {
  try {
    const charity = await Charity.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!charity) return res.status(404).json({ message: 'Charity not found' });
    res.json({ message: 'Charity deactivated' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting charity' });
  }
};

module.exports = { getCharities, getCharityBySlug, createCharity, updateCharity, deleteCharity };
