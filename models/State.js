const mongoose = require("mongoose");


const StateSchema = new mongoose.Schema(
    {
      name: {
        type: String,
        required:true,
        unique: true
      },
      // labName: {
      //   type: String,
      //   required:true
      // },
    
      is_active: { type: Boolean, default: true },
      is_deleted: { type: Boolean, default: false },
    },
    {
      timestamps: true,
      toJSON: { virtuals: true },
      toObject: { virtuals: true },
    }
  );

module.exports = State = mongoose.model("state", StateSchema);