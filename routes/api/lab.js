const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const Lab = require("../../models/Lab")
const router = express.Router();


// @route   POST api/labmaster
// @desc    Add New lab in master
// @access  Private
router.post(
    "/",
    // [check("name", "name is required").not().isEmpty()],
    auth,
    async (req, res) => {
      // return errors if any
    //   const errors = validationResult(req);
    //   if (!errors.isEmpty()) {
    //     return res.status(400).json({ errors: errors.array() });
    //   }
  
      const { labName} = req.body;
      try {
        // see if user exists
        // console.log(lab);
        // let labObj = await lab.findOne({ lab: lab });
        //let labObj = await lab.find();
        //let labExists = labObj.filter((d) => d.lab === lab)
        // console.log(labObj.filter((d) => d.lab === lab))
        // if (labExists.length !== 0) {
        //   return res
        //     .status(400)
        //     .json({ errors: [{ msg: "lab Already Exists" }] });
        // }
  
       let labObj = new Lab({
          labName
        });
        // save phone
  
        await labObj.save();
  
        res.json(labObj);
      } catch (e) {
        console.error("Error Creating lab", e.message);
        res
          .status(500)
          .json({ errors: [{ msg: "Server Error. Please try again later." }] });
      }
    }
  );
  

// @route   GET api/labmaster/:id
// @desc    Get labmaster by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
    try {
      let lab = await Lab.findById(req.params.id);
  
      if (!lab) {
        return res
          .status(404)
          .json({ errors: [{ msg: "lab Not Found" }] });
      }
  
      res.send(lab);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "lab Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   PUT api/labmaster
  // @desc    Edit labmaster
  // @access  Private
  router.put("/:id", auth, async (req, res) => {
    try {
      // see if labmaster exists
      let lab = await Lab.findById(req.params.id);
  
      if (!lab) {
        return res
          .status(404)
          .json({ errors: [{ msg: "lab Does not Exists" }] });
      }
  
      let updatedData = await Lab.findOneAndUpdate(
        { _id: lab._id },
        { $set: req.body },
        { new: true }
      );
      res.json(updatedData);
    } catch (e) {
      console.error("Error Updating lab:", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   DELETE api/labmaster/:id
  // @desc    Delete labmaster by id
  // @access  Private
  router.delete("/:id", auth, async (req, res) => {
    try {
      let lab = await Lab.deleteOne({ _id: req.params.id });
  
      if (!lab) {
        return res
          .status(404)
          .json({ errors: [{ msg: "lab Not Found" }] });
      }
  
      res.json({ msg: "lab Deleted" });
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "lab Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   GET api/labmaster
// @desc    Get labmaster
// @access  Private
router.get("/", auth, async (req, res) => {
    try {
      let lab = await Lab.find();
  
      if (!lab) {
        return res
          .status(404)
          .json({ errors: [{ msg: "lab Not Found" }] });
      }
  
      res.json(lab);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "lab Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  module.exports = router;