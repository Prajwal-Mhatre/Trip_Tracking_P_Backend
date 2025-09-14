const mongoose = require("mongoose");
var crypto = require("crypto");
const config = require("config");
const jwt = require("jsonwebtoken");

const EmployeeSchema = new mongoose.Schema(
    {
      role: {
        type: String,
          },
      driverName: {
        type: String,
      },
      driverLicenseNumber: {
        type: String,
      },
      driverLicenseImg: {
        type: String,
      },
      driverMobile: {
        type: String,
      },
      driverAdharImg: {
        type: String,
      },
      driverAddress: {
        type: String,
      },
     superviserName: {
        type: String,
      },
      superviserMobile: {
        type: String,
      },
      superviserAdharImg: {
        type: String,
      },
      superviserAddress: {
        type: String,
      },
      password:{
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

  
/**
 * Password Hashing middleware
 */
// EmployeeSchema.pre("save", async function (next) {
//   const user = this;

//   //64 length and sha512 digest
//   if (user.isModified("password")) {
//     // Creating a unique salt for a particular user
//     user.salt = crypto.randomBytes(16).toString("hex");
//     user.password = await new Promise((resolve, reject) => {
//       crypto.scrypt(user.password, this.salt, 64, (err, derivedKey) => {
//         if (err) reject(err);
//         resolve(derivedKey.toString("hex"));
//       });
//     });
//   }

//   next();
// });
 
// start

// EmployeeSchema.methods.encryptPassword = async (password, salt) => {
//   const user = this;
//   // Creating a unique salt for a particular user
//   const pass = await new Promise((resolve, reject) => {
//     // user.salt = crypto.randomBytes(16).toString("hex");
//     crypto.scrypt(password, salt, 64, (err, derivedKey) => {
//       if (err) reject(err);
//       resolve(derivedKey.toString("hex"));
//     });
//   });
//   console.log(salt);
//   return pass;
// };

//end

EmployeeSchema.statics.findByCredentials = async (superviserMobile, password) => {
  const user = await Employee.findOne({ superviserMobile: superviserMobile,password:password });
  if (!user) {
    throw Error("Unable to login");
  }

  // const hash = await new Promise((resolve, reject) => {
  //   crypto.scrypt(password, user.salt, 64, (err, derivedKey) => {
  //     if (err) throw err;

  //     resolve(derivedKey.toString("hex"));
  //   });
  // });

  if (user.password != password) {
    throw Error("Unable to login");
  }

  return user;
};

EmployeeSchema.methods.generateAuthToken = async function () {
  const user = this;
  const token = jwt.sign(
    { _id: user._id.toString() },
    config.get("jwtSecret"),
    { expiresIn: 360000 }
  );
  return token;
};

module.exports = Employee = mongoose.model("employee", EmployeeSchema);