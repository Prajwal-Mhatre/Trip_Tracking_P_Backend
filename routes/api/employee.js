const express = require("express");
const jwt = require("jsonwebtoken");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");
const config = require("config");
const Employee = require("../../models/Employee");
const multer = require("multer");
// const nodemailer = require("nodemailer");
var crypto = require("crypto");
const uploads = require("./uploads");
const cdnUrl = config.get("cdnUrl");
const USER_DIR = "public/driverlicence/";
const USER_DIR1 = "public/driverAdharImg/";
const USER_DIR2 = "public/superviserAdharImg/";

// @route   POST api/admin user
// @desc    Register Admin Employee
// @access  Public
router.post(
  "/",
  multer().any(),
  // [
  //   check("firstName", "Employee first name is required").not().isEmpty(),
  //   check("lastName", "Employee last name is required").not().isEmpty(),
  //   check("email", "Employee email is required").not().isEmpty(),
  //   check("password", "Employee password is required").not().isEmpty(),
  //   check("phone", "Employee phone is required").not().isEmpty(),
  //   // check("role_id", "Employee role_id is required").not().isEmpty(),
  // ],
  auth,
  async (req, res) => {
    // return errors if any
   // const errors = validationResult(req);
    // if (!errors.isEmpty()) {
    //   return res.status(400).json({ errors: errors.array() });
    // }
    // console.log(req.body)
    
    try {
      let {
        role,
        superviserName,
        superviserMobile,
        superviserAdharImg,
        superviserAddress,
        password,
        is_active,
  
      } = req.body;
// console.log(req.body)
      // see if user exists
    
        const { files } = req;
      let uploadedFiles = undefined;

      if (files && files.length) {
        uploadedFiles = await uploads.UploadToCDN(files);
        if (uploadedFiles && uploadedFiles.length)
          superviserAdharImg = uploadedFiles[0].fileName;
      }

      const payload = new Employee(req.body);
      const newUser = await payload.save();

      if (uploadedFiles && uploadedFiles.length) {
        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          destDir: USER_DIR2,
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
          res.json({ token , employee:newUser });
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

// @route   PUT api/adminUser
// @desc    Update adminUser
// @access  Public
router.put("/:id", multer().any(), [],auth,  async (req, res) => {
  try {
    // see if specialist exists
    let user = await Employee.findById(req.params.id);

    if (!user || !user._id) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Employee does not exists" }] });
    }

    let {  
      role,
        superviserName,
        superviserMobile,
        superviserAdharImg,
        superviserAddress,
        password,
        is_active,
     } =
      req.body;

    const { files } = req;
    if (files && files.length) {
      let uploadedFiles = await uploads.UploadToCDN(files);
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        superviserAdharImg = uploadedFiles[0].fileName;
        files_delete.push({
          fileName: user.superviserAdharImg,
        });
        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          deleteFiles: files_delete,
          destDir: USER_DIR2,
        });
        if (movedFiles.status !== 200 || !movedFiles.data.success)
          throw new Error("Server Error. Please try again later.");
      } else {
        throw new Error("Server Error. Please try again later.");
      }
    }

    let updatedUser = await Employee.findOneAndUpdate(
      { _id: user._id },
      {
        $set: {
          role,
          superviserName,
          superviserMobile,
          superviserAdharImg,
          superviserAddress,
          password,
          is_active,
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


// @route   POST api/adminuser/images
// @desc    Upload avtar images
// @access  Public
router.post("/images/driverLicenseImg", multer().single("driverLicenseImg"),auth, async (req, res) => {
  try {
    const { headers, file } = req;
    console.log(req.body);
    
    let driverLicenseImg = "";
    let uploadedFiles = await uploads.UploadToCDNS(headers, file);
    console.log(uploadedFiles);
    if (req.body.userId !== "") {
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        driverLicenseImg = `${cdnUrl}/driverlicence/${uploadedFiles[0].fileName}`;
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
        driverLicenseImg = `${cdnUrl}/tribal/${uploadedFiles[0].fileName}`;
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
    res.send(driverLicenseImg);
    // console.log(avtar);
  } catch (e) {
    console.error("Error Creating Avtar:", e.message);
  }
});


// @route   POST api/adminuser/images
// @desc    Upload avtar images
// @access  Public
router.post("/images/driverAdharImg", multer().single("driverAdharImg"),auth, async (req, res) => {
    try {
      const { headers, file } = req;
      console.log(req.body);
      
      let driverAdharImg = "";
      let uploadedFiles = await uploads.UploadToCDNS(headers, file);
      console.log(uploadedFiles);
      if (req.body.userId !== "") {
        if (uploadedFiles && uploadedFiles.length) {
          const files_delete = [];
          driverAdharImg = `${cdnUrl}/driverAdharImg/${uploadedFiles[0].fileName}`;
          // files_delete.push({
          //   fileName: req.body.appointmentId,
          // });
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: USER_DIR1 + req.body.userId,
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
          driverAdharImg = `${cdnUrl}/driverAdharImg/${uploadedFiles[0].fileName}`;
          // files_delete.push({
          //   fileName: req.body.appointmentId,
          // });
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: USER_DIR1,
          });
          // console.log(movedFiles);
          if (movedFiles.status !== 200 || !movedFiles.data.success)
            throw new Error("Server Error. Please try again later.");
        } else {
          throw new Error("Server Error. Please try again later.");
        }
      }
      res.send(driverAdharImg);
      // console.log(avtar);
    } catch (e) {
      console.error("Error Creating Avtar:", e.message);
    }
  });


// @route   POST api/adminuser/images
// @desc    Upload avtar images
// @access  Public
router.post("/images/superviserAdharImg", multer().single("superviserAdharImg"),auth, async (req, res) => {
    try {
      const { headers, file } = req;
      console.log(req.body);
      
      let superviserAdharImg = "";
      let uploadedFiles = await uploads.UploadToCDNS(headers, file);
      console.log(uploadedFiles);
      if (req.body.userId !== "") {
        if (uploadedFiles && uploadedFiles.length) {
          const files_delete = [];
          superviserAdharImg = `${cdnUrl}/superviserAdharImg/${uploadedFiles[0].fileName}`;
          // files_delete.push({
          //   fileName: req.body.appointmentId,
          // });
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: USER_DIR2,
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
          superviserAdharImg = `${cdnUrl}/superviserAdharImg/${uploadedFiles[0].fileName}`;
          // files_delete.push({
          //   fileName: req.body.appointmentId,
          // });
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: USER_DIR2,
          });
          // console.log(movedFiles);
          if (movedFiles.status !== 200 || !movedFiles.data.success)
            throw new Error("Server Error. Please try again later.");
        } else {
          throw new Error("Server Error. Please try again later.");
        }
      }
      res.send(superviserAdharImg);
      // console.log(avtar);
    } catch (e) {
      console.error("Error Creating Avtar:", e.message);
    }
  });

// @route   PUT api/adminUser/password
// @desc    Update adminUser password
// @access  Public
// router.put("/password/:id", multer().any(), [], auth, async (req, res) => {
//   try {
//     // see if specialist exists
//     let user = await Employee.findById(req.params.id);

//     if (!user || !user._id) {
//       return res
//         .status(404)
//         .json({ errors: [{ msg: "Employee does not exists" }] });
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
//       avtar,
//       // password,
//     } = req.body;

//     if (password !== "") {
//       let updatedUser = await Employee.findOneAndUpdate(
//         { _id: user._id },
//         {
//           $set: {
//             firstName,
//             lastName,
//             email,
//             phone,
//             // role_id,
//             is_active,
//             avtar,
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

// @route   GET api/adminUser/:id
// @desc    Register user
// @access  Public
router.get("/:id", auth, async (req, res) => {
  try {
    let user = await Employee.findOne({ _id: req.params.id });

    if (!user) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Employee does not exists" }] });
    }

    res.send(user);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "Employee not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

router.get("/validate/authToken", auth, async (req, res) => {
  if (req.sessionId) {
    let user = await Employee.findOne({ _id: req.sessionId })

    res.send(user);
  } else {
    res.status(400).json({
      errors: [{ msg: "Bad Request. Object Id Not Found / Invalid." }],
    });
  }
});

// @route   DELETE api/adminUser/:id
// @desc    Delete Employee by id
// @access  Private
router.delete("/:id",auth, async (req, res) => {
  try {
    // let deletedUser = await Employee.findOneAndDelete(
    //   { _id: req.params.id },
    //   {
    //     projection: { _id: 1 },
    //   }
    // );

    // if (!deletedUser || !deletedUser._id) {
    //   return res.status(404).json({ errors: [{ msg: "Employee Not Found" }] });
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
    //   res.json({ msg: "Employee Deleted" });
    // }
    let user = await Employee.deleteOne({ _id: req.params.id });
  
    if (!user) {
      return res
        .status(404)
        .json({ errors: [{ msg: "user Not Found" }] });
    }

    res.json({ msg: "user Deleted" });
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "Employee not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/users
// @desc    Register user
// @access  Public
router.get("/",auth, async (req, res) => {
  try {
    let user = await Employee.find();

    if (!user) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Employee does not exists" }] });
    }

    res.json(user);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "Employee not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/adminUser/login
// @desc    Employee Login
// @access  Public
router.post("/login", async (req, res) => {
  try {
    const user = await Employee.findByCredentials(
      req.body.superviserMobile,
      req.body.password
    );
    const token = await user.generateAuthToken();
    res.send({ user, token });
  } catch (e) {
    res
      .status(500)
      .json({ errors: [{ msg: "Mobile or password wrong. Please try again later." }] });
  }
});



module.exports = router;
