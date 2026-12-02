const express = require('express');
const HR = require('../models/HR');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { q, company, page = 1, limit = 10 } = req.query;
    const query = {};

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ];
    }
    if (company) query.company = company;

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const skip = (pageNum - 1) * limitNum;

    const [hrs, total] = await Promise.all([
      HR.find(query).populate('company', 'name').sort('-createdAt').skip(skip).limit(limitNum),
      HR.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: hrs,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const hr = await HR.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!hr) return res.status(404).json({ success: false, message: 'HR contact not found' });
    res.json({ success: true, data: hr });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const hr = await HR.findByIdAndDelete(req.params.id);
    if (!hr) return res.status(404).json({ success: false, message: 'HR contact not found' });
    res.json({ success: true, message: 'HR contact deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;