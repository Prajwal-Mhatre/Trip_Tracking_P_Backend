const mongoose = require("mongoose");
// const bcrypt = require('bcrypt');
var crypto = require("crypto");
const config = require("config");
const jwt = require("jsonwebtoken");

const AdminUserSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: false,
    },
    lastName: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: false,
      unique: true,
    },
    password: {
      type: String,
      required: false,
    },
    salt: {
      type: String,
      required: false,
    },
    phone: {
      type: String,
      required: false,
    },
    avtar: {
      type: String,
      required: false,
    },
    // role_id: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "role",
    // },
    is_active: { type: Boolean, default: true },
    is_deleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

/**
 * Password Hashing middleware
 */
AdminUserSchema.pre("save", async function (next) {
  const user = this;

  //64 length and sha512 digest
  if (user.isModified("password")) {
    // Creating a unique salt for a particular user
    user.salt = crypto.randomBytes(16).toString("hex");
    user.password = await new Promise((resolve, reject) => {
      crypto.scrypt(user.password, this.salt, 64, (err, derivedKey) => {
        if (err) reject(err);
        resolve(derivedKey.toString("hex"));
      });
    });
  }

  next();
});
 
// start

AdminUserSchema.methods.encryptPassword = async (password, salt) => {
  const user = this;
  // Creating a unique salt for a particular user
  const pass = await new Promise((resolve, reject) => {
    // user.salt = crypto.randomBytes(16).toString("hex");
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(derivedKey.toString("hex"));
    });
  });
  console.log(salt);
  return pass;
};

//end

AdminUserSchema.statics.findByCredentials = async (email, password) => {
  const user = await User_admin.findOne({ email: email });
  if (!user) {
    throw Error("Unable to login");
  }

  const hash = await new Promise((resolve, reject) => {
    crypto.scrypt(password, user.salt, 64, (err, derivedKey) => {
      if (err) throw err;

      resolve(derivedKey.toString("hex"));
    });
  });

  if (user.password != hash) {
    throw Error("Unable to login");
  }

  return user;
};

AdminUserSchema.methods.generateAuthToken = async function () {
  const user = this;
  const token = jwt.sign(
    { _id: user._id.toString() },
    config.get("jwtSecret"),
    { expiresIn: 360000 }
  );
  return token;
};

module.exports = User_admin = mongoose.model("AdminUser", AdminUserSchema);
