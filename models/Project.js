const mongoose = require("mongoose");


const ProjectSchema = new mongoose.Schema(
    {
      
      name:{
        type: String,
        required:true
      },
      logo:{
        type:String
      },
      loadingPoint:{
        type: String,
        required:true
      },
      unloadingPoint:{
        type: String,
        required:true
      },
      gstNumber:{
        type: String,
        required:true
      },
      billAddress:{
        type: String,
        required:true
      },
      shippingAddress:{
        type: String,
        required:true
      },
      workOrderNumber:{
        type: String,
        required:true
      },
      workOrderDate: {
        type: Date,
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

module.exports = Project = mongoose.model("project", ProjectSchema);