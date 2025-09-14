const mongoose = require('mongoose');

const RangeMasterSchema = new mongoose.Schema(
  {
    consumable: {
      type: String,
    },
    unit: {
      type: String,
    },
    codeName: {
      type: String,
    },
    age_from: {
      type: Number,
    },
    age_to: {
      type: Number,
    },
    gender: {
      type: String,
    },
    rangeText: {
      type: String,
    },
    range_from: {
      type: Number,
    },
    range_to: {
      type: Number,
    },
    score: {
      type: String,
    },
    status: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

module.exports = rangemaster = mongoose.model('rangemaster', RangeMasterSchema);
