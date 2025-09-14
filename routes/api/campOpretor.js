const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const jwt = require("jsonwebtoken");
const CampOpretor = require("../../models/CampOpretor");
const Camp = require("../../models/Camp");
const router = express.Router();

// @route   POST api/campOpretor
// @desc    Add New camp opretor
// @access  Private
router.post(
    "/",
    // [check("name", "name is required").not().isEmpty()],
    //auth,
    async (req, res) => {
      // return errors if any
    //   const errors = validationResult(req);
    //   if (!errors.isEmpty()) {
    //     return res.status(400).json({ errors: errors.array() });
    //   }
  
      const { mobile } = req.body;
      try {
        let user = await CampOpretor.findOne({ mobile });

        if (user) {
            return res
              .status(400)
              .json({ errors: [{ msg: "Mobile already exists" }] });
          }
          else{
           let payload = new CampOpretor(req.body) 
           const newUser = await payload.save();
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
          }

       
      } catch (e) {
        console.error("Error Creating opretor", e.message);
        res
          .status(500)
          .json({ errors: [{ msg: "Server Error. Please try again later." }] });
      }
    }
  );
  

// @route   GET api/campOpretor/:id
// @desc    Get campOpretor by id
// @access  Private
router.get("/:id",auth, async (req, res) => {
    try {
      let opretor = await CampOpretor.findById(req.params.id).populate('campId');
  
      if (!opretor) {
        return res
          .status(404)
          .json({ errors: [{ msg: "opretor Not Found" }] });
      }
  
      res.send(opretor);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "opretor Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   PUT api/campOpretor
  // @desc    Edit campOpretor
  // @access  Private
  router.put("/:id", auth, async (req, res) => {
    try {
      // see if campOpretor exists
      let opretor = await CampOpretor.findById(req.params.id);
  
      if (!opretor) {
        return res
          .status(404)
          .json({ errors: [{ msg: "opretor Does not Exists" }] });
      }
  
      let updatedData = await CampOpretor.findOneAndUpdate(
        { _id: opretor._id },
        { $set: req.body },
        { new: true }
      );
      res.json(updatedData);
    } catch (e) {
      console.error("Error Updating opretor:", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   DELETE api/campOpretor/:id
  // @desc    Delete campOpretor by id
  // @access  Private
  router.delete("/:id", auth, async (req, res) => {
    try {
      let opretor = await CampOpretor.deleteOne({ _id: req.params.id });
  
      if (!opretor) {
        return res
          .status(404)
          .json({ errors: [{ msg: "opretor Not Found" }] });
      }
  
      res.json({ msg: "opretor Deleted" });
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "opretor Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   GET api/campOpretor
// @desc    Get campOpretor
// @access  Private
router.get("/",auth, async (req, res) => {
    try {
      let opretor = await CampOpretor.find().populate('campId');
  
      if (!opretor) {
        return res
          .status(404)
          .json({ errors: [{ msg: "opretor Not Found" }] });
      }
  
      res.json(opretor);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "opretor Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });

// @route   GET api/campOpretor/login
// @desc    User Login
// @access  Public
router.post("/login", async (req, res) => {
    try {
      const Opretor = await CampOpretor.findByCredentials(req.body.mobile);
      const token = await Opretor.generateAuthToken();
      res.send({ Opretor, token ,status: 'Success'});
    } catch (e) {
      console.log(e)
      res
        .status(500)
        .json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });

// @route   GET api/campOpretor/login/operator
// @desc    Login for Operator
// @access  Public
router.get('/login/operator/:phone', async (req, res) => {
    // get operator user
    try {
      const user = await CampOpretor.findOne({ mobile: req.params.phone });
      // console.log(user);
      if (!user) {
        return res.status(404).json({
          errors: [
            { msg: `Operator Does Not Exists for ${req.params.phone}` },
          ],
        });
      }
      res.send({ session_id: '123456', status: 'Success' });
    } catch (e) {
      res.status(500).json({ errors: [{ msg: 'Operator' + e.message }] });
    }
  });
  
  // @route   POST api/campOpretor/verify/operator/:phone
  // @desc    Login for Operator
  // @access  Public
  router.post('/verify/operator', async (req, res) => {
    // Verify operator user
    try {
        const Opretor = await CampOpretor.findByCredentials(req.body.mobile);
      //   const campTest = await Camp.findOne({_id:Opretor.campId._id})
      // console.log(campTest.campTests)
        const token = await Opretor.generateAuthToken();
        // res.send({ Opretor, token ,status: 'Success'});
        let unique = `${Opretor.campId._id.toString().slice(-4)}${Opretor._id.toString().slice(-4)}`;
        let pl = await Patient.find({uniquePatientId:{ $regex: unique, $options: 'i'}}).sort([['createdAt', -1]]).limit(1);
        let string = pl.length !== 0 ? pl[0].uniquePatientId : "";
        console.log(unique);
      if (Number(req.body.otp) === Number('123456')) {
        res.send({ user: Opretor,lastuniqueId: string, token, status: 'Success' });
      } else {
        res.status(500).json({ errors: [{ msg: 'OTP Not Matched' }] });
      }
    } catch (e) {
      res.status(500).json({ errors: [{ msg: 'Operator ' + e.message}] });
    }
  });

  router.post("/getlastuniqId", async (req, res) => {
    let uq = req.body.uniqueId;
    try {
      let pl = await Patient.find({uniquePatientId:{ $regex: uq, $options: 'i'}}).sort([['createdAt', -1]]).limit(1);
      console.log(pl)
      res.send({ uniqueId: pl[0].uniquePatientId, status: 'Success'});
    } catch (e) {
      console.log(e)
      res
        .status(500)
        .json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });

  module.exports = router;