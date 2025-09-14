const mongoose = require("mongoose");


const VehicleSchema = new mongoose.Schema(
    {
      
      vendorName: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'vendor',
        required: true
      },
      vehicleName: {
        type: String,
        required:true
      },
      vehicleType: {
        type: String,
        required:true
      },
      vehicleNumber: {
        type: String,
        required:true
      },
      vehiclepaper: {
        type: String,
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

//   VehicalSchema.virtual("state", {
//     ref: "state",
//     localField: "statename",
//     foreignField: "_id",
//     justOne: true,
// });

module.exports = Vehicle = mongoose.model("vehicle", VehicleSchema);