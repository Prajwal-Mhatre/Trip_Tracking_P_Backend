const mongoose = require("mongoose");


const MaterialSchema = new mongoose.Schema(
    {
      name: {
        type: String,
        required:true,
      },
      unit: {
        type: String,
        required:true
      },
    
      is_active: { type: Boolean, default: true },
      is_deleted: { type: Boolean, default: false },
    },
    {
      timestamps: true,
      toJSON: { virtuals: true },
      toObject: { virtuals: true },
    }
  );

module.exports = Material = mongoose.model("material", MaterialSchema);