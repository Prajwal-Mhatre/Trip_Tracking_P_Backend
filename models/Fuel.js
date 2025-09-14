const mongoose = require("mongoose");


const FuelSchema = new mongoose.Schema(
  {
    superviser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'employee',
    },
    adminUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser'
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'vehicle'
    },
    type: {
      type: String,
      required: true
    },
    driverName: {
      type: String,
      required: true
    },
    // speedoImg: {
    //   type: String,
    // },
    rate: {
      type: String,
      required: true
    },
    quantity: {
      type: String,
      required: true
    },
    totalAmt: {
      type: String,
      required: true
    },
    fuelFilledBy: {
      type: String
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

module.exports = Fuel = mongoose.model("fuel", FuelSchema);