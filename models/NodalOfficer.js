const mongoose = require("mongoose");


const NodalSchema = new mongoose.Schema(
    {
      
      statename: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'state',
        required: true
      },
      distname: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'district',
        required: true
      },
      designation:{
        type: String,
        required:true
      },
      name:{
        type: String,
        required:true
      },
      phone:{
        type: String,
        required:true
      },
      email:{
        type: String,
        required:true
      },
      address:{
        type: String,
        required:true
      },
      officePincode:{
        type:Number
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

module.exports = NodalOfficer = mongoose.model("nodalOfficer", NodalSchema);