const mongoose = require("mongoose");

const CampSchema = new mongoose.Schema(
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
      campName:{
        type: String,
        required:true
      },
      campId:{
        type: String,
        required:true
      },
      campDate:{
        type:Date
      },
      campDateTo:{
        type:Date
      },
      campAddress:{
        type: String,
        required:true
      },
      campPincode:{
        type:Number,
        required:true
      },
      // campLoginNumber:{
      //   type:Number,
      //   required:true
      // },
      campTests:{
        type:Array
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

module.exports = Camp = mongoose.model("camp", CampSchema);