const express = require('express');
const Company = require('../models/Company');
const HR = require('../models/HR');
const Visit = require('../models/Visit');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/summary', protect, async (req, res) => {
  try {
    const [totalCompanies, totalHRs, totalVisits, topCompanies, yearWise] = await Promise.all([
      Company.countDocuments(),
      HR.countDocuments(),
      Visit.countDocuments(),
      Company.find().sort('-packageLPA').limit(5).select('name packageLPA'),
      Visit.aggregate([
        { $group: { _id: '$year', studentsSelected: { $sum: '$studentsSelected' } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalCompanies,
        totalHRs,
        totalVisits,
        topCompanies,
        yearWise: yearWise.map((item) => ({
          year: item._id,
          studentsSelected: item.studentsSelected,
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;