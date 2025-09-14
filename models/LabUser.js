const mongoose = require("mongoose");
var crypto = require("crypto");
const config = require("config");
const jwt = require("jsonwebtoken");

const LabUserSchema = new mongoose.Schema(
    {
      name:{
        type:String
      },
      logo:{
        type:String
      },
      labName:{
        type:String,
        default: 'Simira-Lab',
      },
      mobile:{
        type: String,
        required: false,
      },
      email: {
        type: String,
        required: false,
      },
      statename: {
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'state',
        required: true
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

/**
 * Password Hashing middleware
 */
LabUserSchema.pre('save', async function (next) {
    const user = this;
  
    //64 length and sha512 digest
    if (user.isModified('password')) {
      // Creating a unique salt for a particular user
      user.salt = crypto.randomBytes(16).toString('hex');
      user.password = await new Promise((resolve, reject) => {
        crypto.scrypt(user.password, this.salt, 64, (err, derivedKey) => {
          if (err) reject(err);
          resolve(derivedKey.toString('hex'));
        });
      });
    }
  
    next();
  });
  
  LabUserSchema.statics.findByCredentials = async (mobile, password) => {
    console.log(mobile);
    const user = await LabUser.findOne({ mobile: mobile }).populate('statename');
    // console.log(user);
    if (!user) {
      throw Error('Unable to login');
    }
  
    // const hash = await new Promise((resolve, reject) => {
    //   crypto.scrypt(password, user.salt, 64, (err, derivedKey) => {
    //     if (err) throw err;
  
    //     resolve(derivedKey.toString("hex"));
    //   });
    // });
  
    // if (user.password != hash) {
    //   throw Error("Unable to login");
    // }
  
    return user;
  };
  
  LabUserSchema.methods.generateAuthToken = async function () {
    const user = this;
    const token = jwt.sign(
      { _id: user._id.toString() },
      config.get('jwtSecret'),
      { expiresIn: 360000 }
    );
    return token;
  };

module.exports = LabUser = mongoose.model("labUser", LabUserSchema);