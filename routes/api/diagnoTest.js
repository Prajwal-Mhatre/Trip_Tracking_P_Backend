const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const Test = require("../../models/DiagnoTest")
const router = express.Router();


// @route   POST api/diagnoTestmaster
// @desc    Add New test in master
// @access  Private
router.post(
    "/",
    // [check("name", "name is required").not().isEmpty()],
    auth,
    async (req, res) => {
    const { name} = req.body;
      try {
        // console.log(req.body.name)
        let test = await Test.findOne({name});
        console.log(test)
        if (test) {
          return res
            .status(400)
            .json({ errors: [{ msg: "test already exists" }] });
        }else{
          let testObj = new Test({
            name
          });
          // save phone
         let newtest =  await testObj.save();
          res.json(newtest);
        }
        
       
      } catch (e) {
        console.error("Error Creating test", e.message);
        res
          .status(500)
          .json({ errors: [{ msg: "Server Error. Please try again later." }] });
      }
    }
  );
  

// @route   GET api/diagnoTestmaster/:id
// @desc    Get diagnoTestmaster by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
    try {
      let test = await Test.findById(req.params.id);
  
      if (!test) {
        return res
          .status(404)
          .json({ errors: [{ msg: "test Not Found" }] });
      }
  
      res.send(test);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "test Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   PUT api/diagnoTestmaster
  // @desc    Edit diagnoTestmaster
  // @access  Private
  router.put("/:id", auth, async (req, res) => {
    try {
      // see if diagnoTestmaster exists
      let test = await Test.findById(req.params.id);
  
      if (!test) {
        return res
          .status(404)
          .json({ errors: [{ msg: "test Does not Exists" }] });
      }
  
      let updatedData = await Test.findOneAndUpdate(
        { _id: test._id },
        { $set: req.body },
        { new: true }
      );
      res.json(updatedData);
    } catch (e) {
      console.error("Error Updating test:", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   DELETE api/diagnoTestmaster/:id
  // @desc    Delete diagnoTestmaster by id
  // @access  Private
  router.delete("/:id", auth, async (req, res) => {
    try {
      let test = await Test.deleteOne({ _id: req.params.id });
  
      if (!test) {
        return res
          .status(404)
          .json({ errors: [{ msg: "test Not Found" }] });
      }
  
      res.json({ msg: "test Deleted" });
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "test Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   GET api/diagnoTestmaster
// @desc    Get diagnoTestmaster
// @access  Private
router.get("/", auth, async (req, res) => {
    try {
      let test = await Test.find();
  
      if (!test) {
        return res
          .status(404)
          .json({ errors: [{ msg: "test Not Found" }] });
      }
  
      res.json(test);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "test Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  module.exports = router;