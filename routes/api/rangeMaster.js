const express = require('express');
const auth = require('../../middleware/auth');
const router = express.Router();
const { check, validationResult } = require('express-validator/check');
const RangeMaster = require('../../models/RangeMaster');
// const { Parser } = require('json2csv');
const csv=require('csvtojson');

// @route   POST api/SimiraPincodeAll
// @desc    Add All SimiraPincode
// @access  Private
router.post(
  "/rangeMasterAll",
  auth,
  async (req, res) => {

    csv()
    .fromFile('rangeMaster.csv')
    .then((jsonObj)=>{

        RangeMaster.insertMany(jsonObj).then(function(){
            console.log("Data inserted");// Success
            res.status(200).json({ success: [{ msg: "Data inserted." }] });
        }).catch(function(error){
            console.log(error);// Failure
            res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
        });
    })

  }

);


// @route   POST api/rangemaster
// @desc    To create Range Master
// @access  Private

router.post(
  '/',
  //   [
  //     check('parameter_atm_check', 'Unique Name is required').not().isEmpty(),
  //     check('days', 'Days is required').not().isEmpty(),
  //   ],
  // auth,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    try {
      let cim = new RangeMaster(req.body);
      let result = await cim.save();
      res.json(result);
    } catch (e) {
      console.error(e.message);
      if (e.kind === 'ObjectId') {
        return res.status(404).json({ msg: 'Not Able to Add Range Master' });
      }
      res
        .status(500)
        .json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
    }
  }
);

// @route   GET api/rangemaster
// @desc    To get the Range Master
// @access  Private

router.get('/', async (req, res) => {
  try {
    let cim = await RangeMaster.find();
    // console.log(cim);

    if (!cim) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'No Range Master Found' }] });
    }

    res.json(cim);
  } catch (e) {
    console.error(e.message);
    if (e.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Range Master not found' });
    }
    res
      .status(500)
      .json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
  }
});

// @route   GET api/rangemaster/:id
// @desc    To get the Range Master by id
// @access  Private

router.get('/:id', auth, async (req, res) => {
  try {
    let cim = await RangeMaster.findById(req.params.id);
    // console.log(cim);

    if (!cim) {
      return res
        .status(404)
        .json({ errors: [{ msg: 'Range Master not found' }] });
    }

    res.json(cim);
  } catch (e) {
    console.error(e.message);
    if (e.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Range Master not found' });
    }
    res
      .status(500)
      .json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
  }
});

// @route   PUT api/rangemaster/:id
// @desc    Update Range Master by id
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    // see if Range Master exists
    let cim = await RangeMaster.findById(req.params.id);
    // console.log(cim);

    if (!cim) {
      return res.status(404).json({
        errors: [{ msg: 'Range Master Does not Exist' }],
      });
    }

    let updatedData = await RangeMaster.findOneAndUpdate(
      { _id: cim._id },
      { $set: req.body },
      { new: true }
    );
    // console.log(updatedData);
    res.send(updatedData);
  } catch (e) {
    console.error('Error Updating Range Master:', e.message);
    res
      .status(500)
      .json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
  }
});

// @route   DELETE api/rangemaster/:id
// @desc    Delete Range Master by id
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // see if Range Master exists
    let cim = await RangeMaster.findById(req.params.id);
    // console.log(cim);

    if (!cim) {
      return res.status(404).json({
        errors: [{ msg: 'Range Master Does not Exist' }],
      });
    }

    let updatedData = await RangeMaster.deleteOne({
      _id: cim._id,
    });
    // console.log(updatedData);
    res.json(updatedData);
  } catch (e) {
    console.error('Error Deleting Range Master:', e.message);
    res
      .status(500)
      .json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
  }
});

module.exports = router;
