const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const State = require("../../models/State")
const router = express.Router();


// @route   POST api/statemaster
// @desc    Add New State in master
// @access  Private
router.post(
    "/",
    // [check("name", "name is required").not().isEmpty()],
    auth,
    async (req, res) => {
    const { name} = req.body;
      try {
        // console.log(req.body.name)
        let state = await State.findOne({name});
        console.log(state)
        if (state) {
          return res
            .status(400)
            .json({ errors: [{ msg: "state already exists" }] });
        }else{
          let stateObj = new State({
            name
          });
          // save phone
         let newState =  await stateObj.save();
          res.json(newState);
        }
        
       
      } catch (e) {
        console.error("Error Creating State", e.message);
        res
          .status(500)
          .json({ errors: [{ msg: "Server Error. Please try again later." }] });
      }
    }
  );
  

// @route   GET api/statemaster/:id
// @desc    Get statemaster by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
    try {
      let state = await State.findById(req.params.id);
  
      if (!state) {
        return res
          .status(404)
          .json({ errors: [{ msg: "State Not Found" }] });
      }
  
      res.send(state);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "State Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   PUT api/statemaster
  // @desc    Edit statemaster
  // @access  Private
  router.put("/:id", auth, async (req, res) => {
    try {
      // see if statemaster exists
      let state = await State.findById(req.params.id);
  
      if (!state) {
        return res
          .status(404)
          .json({ errors: [{ msg: "State Does not Exists" }] });
      }
  
      let updatedData = await State.findOneAndUpdate(
        { _id: state._id },
        { $set: req.body },
        { new: true }
      );
      res.json(updatedData);
    } catch (e) {
      console.error("Error Updating State:", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   DELETE api/statemaster/:id
  // @desc    Delete statemaster by id
  // @access  Private
  router.delete("/:id", auth, async (req, res) => {
    try {
      let state = await State.deleteOne({ _id: req.params.id });
  
      if (!state) {
        return res
          .status(404)
          .json({ errors: [{ msg: "State Not Found" }] });
      }
  
      res.json({ msg: "State Deleted" });
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "State Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   GET api/statemaster
// @desc    Get statemaster
// @access  Private
router.get("/", auth, async (req, res) => {
    try {
      let state = await State.find();
  
      if (!state) {
        return res
          .status(404)
          .json({ errors: [{ msg: "State Not Found" }] });
      }
  
      res.json(state);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "state Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  module.exports = router;