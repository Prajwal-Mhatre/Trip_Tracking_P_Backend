const mongoose = require("mongoose");


const LabSchema = new mongoose.Schema(
    {
      labName: {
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

module.exports = Lab = mongoose.model("lab", LabSchema);