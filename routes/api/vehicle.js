const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");

const Vehicle = require("../../models/Vehicle");

const multer = require("multer");
// const nodemailer = require("nodemailer");
var crypto = require("crypto");
const uploads = require("./uploads");
const { default: mongoose } = require("mongoose");
const cdnUrl = config.get("cdnUrl");
const USER_DIR = "public/vehiclepaper/";
// @route   POST api/vehicle
// @desc    Add New vehicle
// @access  Private
router.post(
  "/",
  multer().any(),
//   [
//     check("title", "Title is required").not().isEmpty(),
//     check("category", "Category is required").not().isEmpty(),
//     check("video_url", "vehicle url is required").not().isEmpty(),
//     check("description", "Discription is required").not().isEmpty(),
//   ],
  auth,
  async (req, res) => {
    // return errors if any
    // const errors = validationResult(req);
    // if (!errors.isEmpty()) {
    //   return res.status(400).json({ errors: errors.array() });
    // }

  
    try {
      let {
        vendorName,
         vehicleName,
         vehicleType,
         vehicleNumber,
         vehiclepaper

      } = req.body;
      // see if video exists
    //   let video = await vehicle.findOne({ category });

    //   if (vehicle) {
    //     return res
    //       .status(404)
    //       .json({ errors: [{ msg: "districts Already Exists" }] });
    //   }
    let user = await Vehicle.findOne({ vehicleNumber });

    if (user) {
      return res
        .status(400)
        .json({ errors: [{ msg: "vehicle already exists" }] });
    }

      const { files } = req;
      let uploadedFiles = undefined;

      if (files && files.length) {
        uploadedFiles = await uploads.UploadToCDN(files);
        if (uploadedFiles && uploadedFiles.length)
          vehiclepaper = uploadedFiles[0].fileName;
      }

      const payload = new Vehicle({
        vendorName,
         vehicleName,
         vehicleType,
         vehicleNumber,
         vehiclepaper
      });
      const newUser = await payload.save();

      if (uploadedFiles && uploadedFiles.length) {
        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          destDir: USER_DIR,
        });
        if (movedFiles.status !== 200 || !movedFiles.data.success)
          throw new Error("Server Error. Please try again later.");
      }
      res.json(newUser);
    } catch (e) {
      console.error("Error Creating vehicle", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  }
);

// @route   POST api/project/images
// @desc    Upload vehiclepaper images
// @access  Public
router.post("/vehiclepaper", multer().single("vehiclepaper"),auth, async (req, res) => {
  try {
    const { headers, file } = req;
    console.log(headers,file);
    let vehiclepaper = "";
    let uploadedFiles = await uploads.UploadToCDNS(headers, file);
    console.log(uploadedFiles);
    if (req.body.userId !== "") {
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        vehiclepaper = `${cdnUrl}/vehiclepaper/${uploadedFiles[0].fileName}`;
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
    } else {
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        vehiclepaper = `${cdnUrl}/vehiclepaper/${uploadedFiles[0].fileName}`;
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
    res.send(vehiclepaper);
    // console.log(vehiclepaper);
  } catch (e) {
    console.error("Error Creating vehiclepaper:", e.message);
  }
});

// @route   GET api/vehicle/:id
// @desc    Get vehicle by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id).populate('vendorName');

    if (!vehicle) {
      return res.status(404).json({ errors: [{ msg: "vehicle Not Found" }] });
    }

    res.send(vehicle);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "vehicle Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   PUT api/vehicle
// @desc    Edit vehicle
// @access  Private
router.put("/:id", auth, async (req, res) => {
  try {
    let user = await Vehicle.findOne({ vehicleNumber:req.body.vehicleNumber });

    if (user) {
      return res
        .status(400)
        .json({ errors: [{ msg: "vehicle already exists" }] });
    }
    // see if vehicle exists
    let vehicle = await Vehicle.findById(req.params.id).populate('vendorName');

    if (!vehicle) {
      return res
        .status(404)
        .json({ errors: [{ msg: "vehicle Does not Exists" }] });
    }

    let updatedData = await Vehicle.findOneAndUpdate(
      { _id: vehicle._id },
      { $set: req.body },
      { new: true }
    );
    res.json(updatedData);
  } catch (e) {
    console.error("Error Updating vehicle:", e.message);
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   DELETE api/vehicle/:id
// @desc    Delete vehicle by id
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    let vehicle = await Vehicle.deleteOne({ _id: req.params.id });

    if (!vehicle) {
      return res.status(404).json({ errors: [{ msg: "vehicle Not Found" }] });
    }

    res.json({ msg: "vehicle Deleted" });
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "vehicle Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/vehicle
// @desc    Get districts
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    let vehicle = await Vehicle.find().populate('vendorName');
// const vehicles = await Vehicle.find({ vendorName: new mongoose.Types.ObjectId('6777b23b0256d0b7dce047ec') })
// console.log(vehicles,'vs');

    if (!vehicle) {
      return res.status(404).json({ errors: [{ msg: "vehicle details Not Found" }] });
    }

    res.json(vehicle);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "vehicle Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});
// @route   GET api/vehicle/statewise/stateid
// @desc    Get districts by state
// @access  Private
// router.get("/statewise/:id", auth, async (req, res) => {
//   try {
//     console.log(req.params.id)
//     let vehicle = await Vehicle.find({vendorName:{_id:req.params.id}}).populate('vendorName');

//     if (!vehicle) {
//       return res.status(404).json({ errors: [{ msg: "vehicle details Not Found" }] });
//     }

//     res.json(vehicle);
//   } catch (e) {
//     console.error(e.message);
//     if (e.kind === "ObjectId") {
//       return res.status(404).json({ msg: "vehicle Not Found" });
//     }
//     res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
//   }
// });

// // @route   GET api/vehicle/mobile/category
// // @desc    Get districts pagination
// // @access  Private
// router.get("/mobile/category", auth, async (req, res) => {
//   try {
//     const page = parseInt(req.query.page) || 0;
//     // const limit = parseInt(req.query.limit) || 0;
//     const limit = 10;
//     const skipIndex = (page - 1) * limit;
//     let vehicle = '';
//     let category = req.query.category_id;
//     if(category === "All") {
//       vehicle = await vehicle.find().populate('category').limit(limit).skip(skipIndex);
//     } else {
//       vehicle = await vehicle.find({category}).populate('category').limit(limit).skip(skipIndex);
//     }
//     let totallength = await vehicle.countDocuments();
//     if (!vehicle) {
//       return res.status(404).json({ errors: [{ msg: "vehicle Not Found" }] });
//     }

//     res.json({success:true,data:vehicle,page:page,perpage:limit, total: totallength});
//   } catch (e) {
//     console.error(e.message);
//     if (e.kind === "ObjectId") {
//       return res.status(404).json({ msg: "vehicle Not Found" });
//     }
//     res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
//   }
// });


// router.post('/validate/title', auth, (req, res) =>
// {
//   let { value, id } = req.body;
//   // console.log(req.body)
//   vehicle.findOne({ title: value })
//     .then((data) =>
//     {
//       if(id) {
//         vehicle.findOne({ title: value })
//           .then((vehicle) =>
//           {
//             if (vehicle)
//             {
//               if(vehicle._id == id) 
//                 res.status(200).send(null);
//               else
//                 res.status(200).send({ error: 'Title already in use!' });
              
//             } else
//             {
//               res.status(200).send(null);
//             }
//           })
//       } else
//       {
//         if(data)
//           res.status(200).send({ error: 'Title already in use!' });
//         else 
//           res.status(200).send(null);
          
//       }
//     })
//     .catch((err) => {
//       res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
//     });
// })


// @route   GET api/materialbyvehicle/:id
// @desc    Get material  by vehicle id
// @access  Private
router.get("/materialbyvehicle/:id", auth, async (req, res) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id)
    .populate({
      path: 'vendorName',
      select: 'materials', // Only fetch these fields from Post
    });

    if (!vehicle) {
      return res.status(404).json({ errors: [{ msg: "vehicle Not Found" }] });
    }

    res.send({materials:vehicle.vendorName.materials});
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "vehicle Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});
module.exports = router;
