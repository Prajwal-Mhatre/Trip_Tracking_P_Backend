const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
var crypto = require("crypto");
const config = require("config");

const CampOpretorSchema = new mongoose.Schema(
    {
      
      name: {
        type: String,
        required: true
      },
      email: {
        type: String,
        required: true
      },
      mobile:{
        type: String,
        required: true,
      },
      campId:{
        type:  mongoose.Schema.Types.ObjectId,
        ref: 'camp',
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

CampOpretorSchema.pre('save', async function (next) {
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
  
  CampOpretorSchema.statics.findByCredentials = async (mobile) => {
    console.log(mobile);
    const user = await CampOpretor.findOne({ mobile: mobile });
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
  
  CampOpretorSchema.methods.generateAuthToken = async function () {
    const user = this;
    const token = jwt.sign(
      { _id: user._id.toString() },
      config.get('jwtSecret'),
      { expiresIn: 360000 }
    );
    return token;
  };

module.exports = CampOpretor = mongoose.model("campOpretor", CampOpretorSchema);