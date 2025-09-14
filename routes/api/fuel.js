const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const Fuel = require("../../models/Fuel")
const router = express.Router();
const multer = require("multer");
const uploads = require("./uploads");
const cdnUrl = config.get("cdnUrl");
const USER_DIR = "public/speedoImg/";
const moment = require('moment')
// @route   POST api/fuel
// @desc    Add New fuel in master
// @access  Private
router.post(
    "/",
    // [check("name", "name is required").not().isEmpty()],
    
    async (req, res) => {
      // return errors if any
    //   const errors = validationResult(req);
    //   if (!errors.isEmpty()) {
    //     return res.status(400).json({ errors: errors.array() });
    //   }
  
      const { 
        superviser,
        adminUser,
        vehicle,
        driverName,
        type,
        rate,
        quantity,
        totalAmt,
        fuelFilledBy
      } = req.body;
      try {
    
    const payload = new Fuel({
      superviser,
      adminUser,
      vehicle,
      driverName,
      type,
      rate,
      quantity,
      totalAmt,
      fuelFilledBy
          });
  
  
          const newFuel = await payload.save();
          if (newFuel._id) {
            console.log("Fuel saved successfully:", newFuel);
            return res.json(newFuel);
          }
        
      } catch (e) {
        console.error("Error Creating fuel", e.message);
        res
          .status(500)
          .json({ errors: [{ msg: "Server Error. Please try again later." }] });
      }
    }
  );
  
// @route   POST api/adminuser/images
// @desc    Upload avtar images
// @access  Public
router.post("/images/speedoImg", multer().single("speedoImg"), async (req, res) => {
  try {
    const { headers, file } = req;
    console.log(req.body);
    
    let speedoImg = "";
    let uploadedFiles = await uploads.UploadToCDNS(headers, file);
    console.log(uploadedFiles);
    if (req.body.userId !== "") {
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];
        speedoImg = `${cdnUrl}/speedoImg/${uploadedFiles[0].fileName}`;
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
        speedoImg = `${cdnUrl}/speedoImg/${uploadedFiles[0].fileName}`;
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
    res.send(speedoImg);
    // console.log(avtar);
  } catch (e) {
    console.error("Error Creating Avtar:", e.message);
  }
});


// @route   GET api/fuel/:id
// @desc    Get fuel by id
// @access  Private
router.get("/:id",  async (req, res) => {
    try {
      let fuel = await Fuel.findById(req.params.id).populate('superviser');
  
      if (!fuel) {
        return res
          .status(404)
          .json({ errors: [{ msg: "fuel Not Found" }] });
      }
  
      res.send(fuel);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "fuel Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   PUT api/fuel
  // @desc    Edit fuel
  // @access  Private
  router.put("/:id", multer().any(), [],  async (req, res) => {
    try {
      // see if specialist exists
      let user = await Fuel.findById(req.params.id);
  
      if (!user || !user._id) {
        return res
          .status(404)
          .json({ errors: [{ msg: "Fuel does not exists" }] });
      }
  
      let {  
          speedoImg,
       } =
        req.body;
  
      const { files } = req;
      if (files && files.length) {
        let uploadedFiles = await uploads.UploadToCDN(files);
        if (uploadedFiles && uploadedFiles.length) {
          const files_delete = [];
          speedoImg = uploadedFiles[0].fileName;
          files_delete.push({
            fileName: user.speedoImg,
          });
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: USER_DIR,
          });
          if (movedFiles.status !== 200 || !movedFiles.data.success)
            throw new Error("Server Error. Please try again later.");
        } else {
          throw new Error("Server Error. Please try again later.");
        }
      }
  
      let updatedUser = await Fuel.findOneAndUpdate(
        { _id: user._id },
        {
          $set: {
            speedoImg,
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
  
  // @route   DELETE api/fuel/:id
  // @desc    Delete fuel by id
  // @access  Private
  router.delete("/:id",  async (req, res) => {
    try {
      let fuel = await Fuel.deleteOne({ _id: req.params.id });
  
      if (!fuel) {
        return res
          .status(404)
          .json({ errors: [{ msg: "fuel Not Found" }] });
      }
  
      res.json({ msg: "fuel Deleted" });
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "fuel Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   GET api/fuel
// @desc    Get fuel
// @access  Private
router.get("/",  async (req, res) => {
    try {
      let fuel = await Fuel.find().populate('superviser').populate('adminUser').populate('vehicle');
  
      if (!fuel) {
        return res
          .status(404)
          .json({ errors: [{ msg: "fuel Not Found" }] });
      }
  
      res.json(fuel);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "fuel Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });

  // @route   GET api/trip by Supervisor
  // @desc    Get specialists
  // @access  Private
  router.get("/bySupervisor/:id",  async (req, res) => {
    try {
      let fuel = await Fuel.find({superviser:req.params.id})
      .populate('superviser').populate('vehicle')
  
      if (!fuel) {
        return res
          .status(404)
          .json({ errors: [{ msg: "Fuel Not Found" }] });
      }
  
      res.json(fuel);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "Fuel Not Found" });
      }
      res
        .status(500)
        .json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });

  //byperiod
router.post('/byPeriod', async (req, res) => {
  console.log('appointment/fmc/byPeriod => req.body : ', req.body);
  /* ---- Static OFFSET for Live Server ---- */
  const startDate = moment(req.body.startDate)
    .add(330, 'minutes')
    .startOf('day');
  const endDate = moment(req.body.endDate).add(330, 'minutes').endOf('day');
  const criterion = req.body.criterion || {};
  const columns = req.body.columns || {};

  try {
    let appointments = await Fuel.find(
      {
        createdAt: {
          $gte: startDate.toDate(),
          $lte: endDate.toDate(),
        },
        ...criterion,
      },
      columns
    )
    .populate('superviser');
    if (!appointments) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'Fuel Not Found' }] });
    }

    res.json(appointments);
  } catch (e) {
    console.error(e.message);
    if (e.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Fuel Not Found' });
    }
    res
      .status(500)
      .json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
  }
});
  module.exports = router;