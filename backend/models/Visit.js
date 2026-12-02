const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    year: { type: Number, required: true },
    studentsSelected: { type: Number, default: 0 },
    highestPackageLPA: { type: Number },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

visitSchema.index({ company: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Visit', visitSchema);