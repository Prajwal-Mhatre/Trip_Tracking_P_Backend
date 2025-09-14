const mongoose = require("mongoose");


const PatientSchema = new mongoose.Schema(
    {
      firstName: {
        type: String,
        required: false,
      },
      middleName: {
        type: String,
        required: false,
      },
      lastName: {
        type: String,
        required: false,
      },
      email: {
        type: String,
        required:false
      },
      mobile: {
        type: String,
        required:false
      },
      campId:{
        type: String,
        required:false
      },
      gender:{
        type: String,
        required:false
      },
      age:{
        type: String,
        required:false
      },
      campDate:{
        type: Date,
      },
      district:{
        type: String,
      },
      dob: {
        type: Date,
      },
      bloodGroup: {
        type: String,
        required: false,
      },
      pincode: {
        type: Number,
        required: false,
      },
      address: {
        type: String,
      },
      abdymId: {
        type: Number
      },
      aadhaarNumber:{
        type:Number
      },
      avtar: {
        type: String,
        required: false,
        default: "",
      },
      aadhaarphoto: {
        type: String,
        required: false,
        default: "",
      }, 
      location: {
        type: { type: String },
        coordinates: [{ type: Number }],
      },
      uniquePatientId: {
        type: String,
        required: true,
        unique: true
      },
      PatientId: {
        type: String,
        required: false,
      },
      simiraPatientId:{
        type:String
      },
      simiraBillId:{
        type:String
      },
      simiraAppoinmentId:{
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

module.exports = Patient = mongoose.model("patient", PatientSchema);