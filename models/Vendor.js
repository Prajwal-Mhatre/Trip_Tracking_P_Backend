const mongoose = require("mongoose");


const VendorSchema = new mongoose.Schema(
  {

    companyName: {
      type: String,
      required: true
    },
    OwnerName: {
      type: String,
      required: true
    },
    OwnerEmail: {
      type: String,
      required: true
    },
    OwnerMobile: {
      type: String,
      required: true
    },
    gstNumber: {
      type: String,
      required: true
    },
    companyAddress: {
      type: String,
      required: true
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'project'
    },
    materials: {
      type:Array,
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

module.exports = Vendor = mongoose.model("vendor", VendorSchema);