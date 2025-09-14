const mongoose = require("mongoose");

const TripSchema = new mongoose.Schema(
    {  
      supervisor:{
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'employee'
      }, 
      adminUser:{
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'AdminUser'
      }, 
      project: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'project',
        required: true
      },
      // loadingPoint:{
      //   type: String,
      //   required:true
      // },
      // unloadingPoint:{
      //   type: String,
      //   required:true
      // },
      vehicle: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'vehicle',
        required: true
      },
      // vendor: {
      //   type:  mongoose.Schema.Types.ObjectId,
      //   ref: 'vendor',
      // },
      // material:{
      //   type:  mongoose.Schema.Types.ObjectId,
      //   ref: 'material',
      //   required: true
      // },
      material:{
        type:Array,

      },
      weight:{
        type: String,
        required:true
      },
      startDate:{
        type:Date
      },
      endDate:{
        type:Date
      },
      reciept1Number:{
        type: String,
      },
      reciept2Number:{
        type: String,
      },
      driverName:{
        type: String,
      },
      driverLicence:{
        type: String,
      },
      recieptPic1:{
        type: String,
      },
      recieptPic2:{
        type: String,
      },
      tripStatus:{
        type:String,
        enum: [
            'Pending',
            'Completed',
          ],
          default: 'Pending',
      },
      tripCreatedBy:{
        type:String
      },
     tripCloseBy:{
      type:String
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

module.exports = Trip = mongoose.model("trip", TripSchema);