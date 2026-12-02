const express = require('express');
const Company = require('../models/Company');
const HR = require('../models/HR');
const Visit = require('../models/Visit');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const {
      search,
      minPackage,
      maxPackage,
      year,
      branch,
      backlog,
      maxCGPA,
      industry,
      sort,
      page = 1,
      limit = 9,
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { industry: { $regex: search, $options: 'i' } },
        { roles: { $regex: search, $options: 'i' } },
      ];
    }

    if (minPackage || maxPackage) {
      query.packageLPA = {};
      if (minPackage) query.packageLPA.$gte = Number(minPackage);
      if (maxPackage) query.packageLPA.$lte = Number(maxPackage);
    }

    if (year) {
      const visitsInYear = await Visit.find({ year: Number(year) }).distinct('company');
      query.$or = [
        ...(query.$or || []),
        { lastVisitYear: Number(year) },
        { _id: { $in: visitsInYear } },
      ];
    }

    if (branch) query.eligibleBranches = branch;
    if (backlog === 'true') query.backlogAllowed = true;
    if (maxCGPA) query.minCGPA = { $lte: Number(maxCGPA) };
    if (industry) query.industry = industry;

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.max(1, Number(limit));
    const skip = (pageNum - 1) * limitNum;

    const sortOption = sort || '-createdAt';

    const [companies, total] = await Promise.all([
      Company.find(query).sort(sortOption).skip(skip).limit(limitNum),
      Company.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: companies,
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    const [hr, visits] = await Promise.all([
      HR.find({ company: company._id }).sort('-createdAt'),
      Visit.find({ company: company._id }).sort('-year'),
    ]);

    res.json({
      success: true,
      data: {
        ...company.toObject(),
        hr,
        visits,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const company = await Company.create(req.body);
    res.status(201).json({ success: true, data: company });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, data: company });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    await Promise.all([
      HR.deleteMany({ company: req.params.id }),
      Visit.deleteMany({ company: req.params.id }),
    ]);

    res.json({ success: true, message: 'Company, HR contacts, and visits deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:companyId/hr', protect, adminOnly, async (req, res) => {
  try {
    const hr = await HR.create({ ...req.body, company: req.params.companyId });
    res.status(201).json({ success: true, data: hr });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.post('/:companyId/visits', protect, adminOnly, async (req, res) => {
  try {
    const visit = await Visit.create({ ...req.body, company: req.params.companyId });
    const visits = await Visit.find({ company: req.params.companyId });
    const maxYear = Math.max(...visits.map((v) => v.year));
    await Company.findByIdAndUpdate(req.params.companyId, { lastVisitYear: maxYear });

    res.status(201).json({ success: true, data: visit });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: `Visit record for year ${req.body.year} already exists for this company.`,
      });
    }
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;