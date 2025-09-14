const express = require("express");
const jwt = require("jsonwebtoken");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");
const config = require("config");
const LabUser = require("../../models/LabUser");
const multer = require("multer");
// const nodemailer = require("nodemailer");
var crypto = require("crypto");
const uploads = require("./uploads");
const cdnUrl = config.get("cdnUrl");
const USER_DIR = "public/labuser/";

// @route   POST api/labUser user
// @desc    Register Admin User
// @access  Public
router.post(
  "/",
  multer().any(),
  // [
  //   check("firstName", "User first name is required").not().isEmpty(),
  //   check("lastName", "User last name is required").not().isEmpty(),
  //   check("email", "User email is required").not().isEmpty(),
  //   check("password", "User password is required").not().isEmpty(),
  //   check("phone", "User phone is required").not().isEmpty(),
  //   // check("role_id", "User role_id is required").not().isEmpty(),
  // ],
  async (req, res) => {
    // return errors if any
   // const errors = validationResult(req);
    // if (!errors.isEmpty()) {
    //   return res.status(400).json({ errors: errors.array() });
    // }
    console.log(req.body)
    try {
      let {
        name,
        email,
        mobile,
        labName,
        statename,
        // role_id,
        is_active,
        logo,
      } = req.body;

      // see if user exists
      let user = await LabUser.findOne({statename });
console.log(user)
      if (user) {
        return res
          .status(400)
          .json({ errors: [{ msg: "User already exists" }] });
      }

      const { files } = req;
      let uploadedFiles = undefined;

      if (files && files.length) {
        uploadedFiles = await uploads.UploadToCDN(files);
        if (uploadedFiles && uploadedFiles.length)
          logo = uploadedFiles[0].fileName;
      }

      const payload = new LabUser({
        name,
        email,
        mobile,
        labName,
        statename,
        // role_id,
        is_active,
        logo,
      });
      const newUser = await payload.save();

      if (uploadedFiles && uploadedFiles.length) {
        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          destDir: USER_DIR + newUser._id,
        });
        if (movedFiles.status !== 200 || !movedFiles.data.success)
          throw new Error("Server Error. Please try again later.");
      }

      // return jsonwebtoken
      const tokenPayload = {
        id: newUser._id,
      };

      jwt.sign(
        tokenPayload,
        config.get("jwtSecret"),
        { expiresIn: 360000 },
        (err, token) => {
          if (err) {
            throw err;
          }
          req.user = newUser;
          res.json({ token });
        }
      );
    } catch (e) {
      console.error(e.message);
      res
        .status(500)
        .json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  }
);

// @route   PUT api/labUser
// @desc    Update adminUser
// @access  Public
router.put("/:id", multer().any(), [],  async (req, res) => {
  try {
    // see if specialist exists
    let user = await LabUser.findById(req.params.id);

    if (!user || !user._id) {
      return res
        .status(404)
        .json({ errors: [{ msg: "User does not exists" }] });
    }

    let { name,
        email,
        mobile,
        labName,
        statename,
        // role_id,
        is_active,
        logo } =
      req.body;

    const { files } = req;
    if (files && files.length) {
      let uploadedFiles = await uploads.UploadToCDN(files);
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        logo = uploadedFiles[0].fileName;
        files_delete.push({
          fileName: user.logo,
        });
        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          deleteFiles: files_delete,
          destDir: USER_DIR + user._id,
        });
        if (movedFiles.status !== 200 || !movedFiles.data.success)
          throw new Error("Server Error. Please try again later.");
      } else {
        throw new Error("Server Error. Please try again later.");
      }
    }

    let updatedUser = await LabUser.findOneAndUpdate(
      { _id: user._id },
      {
        $set: {
            name,
            email,
            mobile,
            labName,
            statename,
            // role_id,
            is_active,
            logo
        },
      },
      { new: true }
    );
    res.json(updatedUser);
  } catch (e) {
    console.error("Error Updating Admin:", e.message);
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// added by suresh
// @route   POST api/labUser/images
// @desc    Upload logo images
// @access  Public
router.post("/images", multer().single("logo"), async (req, res) => {
  try {
    const { headers, file } = req;
    console.log(req.body);
    let logo = "";
    let uploadedFiles = await uploads.UploadToCDNS(headers, file);
    console.log(uploadedFiles);
    if (req.body.userId !== "") {
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        logo = `${cdnUrl}/labuser/${req.body.userId}/${uploadedFiles[0].fileName}`;
        // files_delete.push({
        //   fileName: req.body.appointmentId,
        // });
        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          deleteFiles: files_delete,
          destDir: USER_DIR + req.body.userId,
        });
        // console.log(movedFiles);
        if (movedFiles.status !== 200 || !movedFiles.data.success)
          throw new Error("Server Error. Please try again later.");
      } else {
        throw new Error("Server Error. Please try again later.");
      }
    } else {
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        logo = `${cdnUrl}/labuser/${uploadedFiles[0].fileName}`;
        // files_delete.push({
        //   fileName: req.body.appointmentId,
        // });
        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          deleteFiles: files_delete,
          destDir: USER_DIR,
        });
        // console.log(movedFiles);
        if (movedFiles.status !== 200 || !movedFiles.data.success)
          throw new Error("Server Error. Please try again later.");
      } else {
        throw new Error("Server Error. Please try again later.");
      }
    }
    res.send(logo);
    // console.log(logo);
  } catch (e) {
    console.error("Error Creating logo:", e.message);
  }
});

// added by suresh
// @route   PUT api/adminUser/password
// @desc    Update adminUser password
// @access  Public
// router.put("/password/:id", multer().any(), [], auth, async (req, res) => {
//   try {
//     // see if specialist exists
//     let user = await User.findById(req.params.id);

//     if (!user || !user._id) {
//       return res
//         .status(404)
//         .json({ errors: [{ msg: "User does not exists" }] });
//     }

//     let password = await user.encryptPassword(req.body.password, user.salt);
//     console.log(password);

//     let {
//       firstName,
//       lastName,
//       email,
//       phone,
//       // role_id,
//       is_active,
//       logo,
//       // password,
//     } = req.body;

//     if (password !== "") {
//       let updatedUser = await User.findOneAndUpdate(
//         { _id: user._id },
//         {
//           $set: {
//             firstName,
//             lastName,
//             email,
//             phone,
//             // role_id,
//             is_active,
//             logo,
//             password,
//           },
//         },
//         { new: true }
//       );
//       res.json(updatedUser);
//       console.log(updatedUser);
//     }
//   } catch (e) {
//     console.error("Error Updating Admin:", e.message);
//     res
//       .status(500)
//       .json({ errors: [{ msg: "Server Error. Please try again later." }] });
//   }
// });

// @route   GET api/labUser/:id
// @desc    Register user
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    let user = await LabUser.findOne({ _id: req.params.id }).populate('statename');

    if (!user) {
      return res
        .status(404)
        .json({ errors: [{ msg: "User does not exists" }] });
    }

    res.send(user);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "User not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// router.get("/validate/authToken", auth, async (req, res) => {
//   if (req.sessionId) {
//     let user = await User.findOne({ _id: req.sessionId }).populate("role_id");

//     res.send(user);
//   } else {
//     res.status(400).json({
//       errors: [{ msg: "Bad Request. Object Id Not Found / Invalid." }],
//     });
//   }
// });

// @route   DELETE api/labUser/:id
// @desc    Delete User by id
// @access  Private
router.delete("/:id", async (req, res) => {
  try {
    // let deletedUser = await LabUser.findOneAndDelete(
    //   { _id: req.params.id },
    //   {
    //     projection: { _id: 1 },
    //   }
    // );

    // if (!deletedUser || !deletedUser._id) {
    //   return res.status(404).json({ errors: [{ msg: "User Not Found" }] });
    // } else {
    //   const dirs_to_delete = [];
    //   dirs_to_delete.push({
    //     dirName: USER_DIR + deletedUser._id,
    //   });
    //   // const dirDelete = await uploads.MoveDeleteFiles({
    //   //   dirs_to_delete,
    //   // });
    //   if (dirDelete.status !== 200 || !dirDelete.data.success)
    //     throw new Error("Server Error. Please try again later.");
    //   res.json({ msg: "User Deleted" });
    // }
    let user = await LabUser.deleteOne({ _id: req.params.id });
  
    if (!user) {
      return res
        .status(404)
        .json({ errors: [{ msg: "user Not Found" }] });
    }

    res.json({ msg: "user Deleted" });
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "User not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/labUser
// @desc    Register user
// @access  Public
router.get("/", async (req, res) => {
  try {
    let user = await LabUser.find().populate('statename');

    if (!user) {
      return res
        .status(404)
        .json({ errors: [{ msg: "User does not exists" }] });
    }

    res.json(user);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "User not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/labUser/login
// @desc    User Login
// @access  Public
router.post("/login", async (req, res) => {
  try {
    const user = await LabUser.findByCredentials(req.body.mobile);
    const token = await user.generateAuthToken();
    res.send({ user, token ,status: 'Success'});
  } catch (e) {
    console.log(e)
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// router.get("/validate/email/:email", async (req, res) => {
//   const email = req.params.email;
//   await User.findOne({ email }, async (err, user) => {
//     if (err || !user) {
//       return res.json({ error: "User with this email does not exists." });
//     } else {
//       return res.json({ success: "true" });
//     }
//   });
// });

// router.get("/validate/resetToken/:token", async (req, res) => {
//   try {
//     const token = req.params.token;
//     const decoded = jwt.verify(token, config.get("sessionSecret"));
//     const user = await User.findOne({ salt: decoded.salt });
//     if (!user) {
//       res.status(401).send({ error: "Link is not valid", flag: true });
//     }
//     res.send(user);
//   } catch (e) {
//     if (e.name === "TokenExpiredError" || e.name === "JsonWebTokenError") {
//       res.status(401).send({ errror: "Token is not valid", flag: true });
//     } else {
//       res.status(401).send(e);
//     }
//   }
// });

// router.post("/forgot-password", async (req, res) => {
//   const { email } = req.body;
//   // see if user exists
//   await User.findOne({ email }, async (err, user) => {
//     if (err || !user) {
//       return res
//         .status(400)
//         .json({ error: "User with this email does not exists." });
//     }
//     const token = jwt.sign({ salt: user.salt }, config.get("sessionSecret"), {
//       expiresIn: "25m",
//     });

//     const data = {
//       from: "noreply@healthnova.com",
//       to: email,
//       subject: "Password Reset Link",
//       html: `
//           <h2>Please click on given link below to reset your password.</h2>
//           <a href="${config.get(
//             "clientUrl"
//           )}/reset-password/${token}" target="_blank">Reset Password</a>
//       `,
//     };

//     // create reusable transporter object using the default SMTP transport
//     let transporter = nodemailer.createTransport({
//       host: "smtp.elasticemail.com",
//       port: 2525,
//       secure: false,
//       auth: {
//         user: "hello@healthnovoindia.com", // generated ethereal user
//         pass: "2C166AB3E5391105DD58D5934FF9A0B00087", // generated ethereal password
//       },
//     });

//     // send mail with defined transport object
//     await transporter
//       .sendMail(data)
//       .then((data) => {
//         res.json({
//           message:
//             "We have sent reset link on your registered email id. Please click on link to proceed with reset password.",
//         });
//       })
//       .catch((err) => {
//         res.status(400).send(err);
//       });
//   });
// });

// router.post("/reset-password", async (req, res) => {
//   const { token, password } = req.body;
//   const decoded = jwt.verify(token, config.get("sessionSecret"));
//   const user = await User.findOne({ salt: decoded.salt });
//   const hash = await new Promise((resolve, reject) => {
//     crypto.scrypt(password, decoded.salt, 64, (err, derivedKey) => {
//       if (err) throw err;

//       resolve(derivedKey.toString("hex"));
//     });
//   });

//   if (user) {
//     if (user.password === hash) {
//       res.json({ error: "Please enter new password" });
//     } else {
//       user.password = password;
//       user.save();
//       res.json({
//         message:
//           "Your password has been updated. Now you can login with updated password.",
//       });
//     }
//   } else {
//     res.status(400).json({
//       message: "Link has been expired. Please restart forgot password process.",
//     });
//   }
// });

module.exports = router;
