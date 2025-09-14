const mongoose = require("mongoose");


const DistrictSchema = new mongoose.Schema(
    {
      
      statename: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'state',
        required: true
      },
      distname: {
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

//   DistrictSchema.virtual("state", {
//     ref: "state",
//     localField: "statename",
//     foreignField: "_id",
//     justOne: true,
// });

module.exports = District = mongoose.model("district", DistrictSchema);