const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    industry: { type: String, default: '' },
    website: { type: String, default: '' },
    location: { type: String, default: '' },
    description: { type: String, default: '' },
    packageLPA: { type: Number, required: true },
    minCGPA: { type: Number, default: 0 },
    backlogAllowed: { type: Boolean, default: false },
    eligibleBranches: [{ type: String }],
    roles: [{ type: String }],
    selectionRounds: [{ type: String }],
    lastVisitYear: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);