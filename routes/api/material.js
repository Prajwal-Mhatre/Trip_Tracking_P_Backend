const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const Material = require("../../models/Material")
const router = express.Router();


// @route   POST api/statemaster
// @desc    Add New Material in master
// @access  Private
router.post(
    "/",
    // [check("name", "name is required").not().isEmpty()],
    auth,
    async (req, res) => {
    const { name,unit} = req.body;
      try {
        // console.log(req.body.name)
        let material = await Material.findOne({name});
        console.log(material)
        if (material) {
          return res
            .status(400)
            .json({ errors: [{ msg: "material already exists" }] });
        }else{
          let stateObj = new Material({
            name,
            unit
          });
          // save phone
         let newState =  await stateObj.save();
          res.json(newState);
        }
        
       
      } catch (e) {
        console.error("Error Creating Material", e.message);
        res
          .status(500)
          .json({ errors: [{ msg: "Server Error. Please try again later." }] });
      }
    }
  );
  

// @route   GET api/statemaster/:id
// @desc    Get statemaster by id
// @access  Private
router.get("/:id",auth, async (req, res) => {
    try {
      let material = await Material.findById(req.params.id);
  
      if (!material) {
        return res
          .status(404)
          .json({ errors: [{ msg: "Material Not Found" }] });
      }
  
      res.send(material);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "Material Not Found" });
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
      let material = await Material.findById(req.params.id);
  
      if (!material) {
        return res
          .status(404)
          .json({ errors: [{ msg: "Material Does not Exists" }] });
      }
  
      let updatedData = await Material.findOneAndUpdate(
        { _id: material._id },
        { $set: req.body },
        { new: true }
      );
      res.json(updatedData);
    } catch (e) {
      console.error("Error Updating Material:", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   DELETE api/statemaster/:id
  // @desc    Delete statemaster by id
  // @access  Private
  router.delete("/:id",auth, async (req, res) => {
    try {
      let material = await Material.deleteOne({ _id: req.params.id });
  
      if (!material) {
        return res
          .status(404)
          .json({ errors: [{ msg: "Material Not Found" }] });
      }
  
      res.json({ msg: "Material Deleted" });
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "Material Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   GET api/statemaster
// @desc    Get statemaster
// @access  Private
router.get("/", auth, async (req, res) => {
    try {
      let material = await Material.find();
  
      if (!material) {
        return res
          .status(404)
          .json({ errors: [{ msg: "Material Not Found" }] });
      }
  
      res.json(material);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "material Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  module.exports = router;