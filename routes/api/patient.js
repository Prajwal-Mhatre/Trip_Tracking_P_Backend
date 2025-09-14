const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const Patient = require("../../models/Patient")
const router = express.Router();
const fs = require('fs');
const PATIENT_DIR = 'public/tribalpatient/';
const uploads = require('./uploads');
const moment = require('moment');
const getLatLngByZipcode = require('../../utils/getlatLong');
const Camp = require("../../models/Camp");
const axios = require("axios");
const CampOpretor = require("../../models/CampOpretor");
const District = require("../../models/District");

// @route   POST api/patient
// @desc    Add New patient in master
// @access  Private
router.post(
    "/",
    // [check("name", "name is required").not().isEmpty()],
    auth,
    async (req, res) => {
    // const { } = req.body;
      try {
        // console.log(req.body.name)
        // let patient = await Patient.findOne({name});
        // console.log(patient)
        // if (patient) {
        //   return res
        //     .status(400)
        //     .json({ errors: [{ msg: "patient already exists" }] });
        // }else{
          let patientObj = new Patient(
            req.body
          );
          // save phone
         let newpatient =  await patientObj.save();
          res.json(newpatient);
        // }
        
       
      } catch (e) {
        console.error("Error Creating patient", e.message);
        res
          .status(500)
          .json({ errors: [{ msg: "Server Error. Please try again later." }] });
      }
    }
  );
  

// @route   GET api/patient/:id
// @desc    Get patient by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
    try {
      let patient = await Patient.findById(req.params.id);
  
      if (!patient) {
        return res
          .status(404)
          .json({ errors: [{ msg: "patient Not Found" }] });
      }
  
      res.send(patient);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "patient Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   PUT api/patient
  // @desc    Edit patient
  // @access  Private
  router.put("/:id", auth, async (req, res) => {
    try {
      // see if patient exists
      let patient = await Patient.findById(req.params.id);
  
      if (!patient) {
        return res
          .status(404)
          .json({ errors: [{ msg: "patient Does not Exists" }] });
      }
  
      let updatedData = await Patient.findOneAndUpdate(
        { _id: patient._id },
        { $set: req.body },
        { new: true }
      );
      res.json(updatedData);
    } catch (e) {
      console.error("Error Updating patient:", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
  // @route   DELETE api/patient/:id
  // @desc    Delete patient by id
  // @access  Private
  router.delete("/:id", auth, async (req, res) => {
    try {
      let patient = await Patient.deleteOne({ _id: req.params.id });
  
      if (!patient) {
        return res
          .status(404)
          .json({ errors: [{ msg: "patient Not Found" }] });
      }
  
      res.json({ msg: "patient Deleted" });
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "patient Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });
  
// @route   GET api/patient
// @desc    Get patient
// @access  Private
router.get("/", auth, async (req, res) => {
    try {
      let patient = await Patient.find();
  
      if (!patient) {
        return res
          .status(404)
          .json({ errors: [{ msg: "patient Not Found" }] });
      }
  
      res.json(patient);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "patient Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });

    // @route   GET api/patient/findbycampId/:id
// @desc    Get patient by campId
// @access  Private
router.post("/findbycampId", auth, async (req, res) => {
    console.log('req',req.body.campId)
    try {
      var queryObj = {};
      if (req.body.campId != '') {
        queryObj['campId'] = { $in: req.body.campId };
      }
      if (req.body.campDate != '') {
        queryObj['campDate'] = { $in: req.body.campDate };
      }
      if (req.body.district != '') {
        queryObj['district'] = { $in: req.body.district };
      }
      if (req.body.sAge != '' && req.body.eAge !='') {
        queryObj['age'] = { $gte: req.body.sAge, $lte: req.body.eAge };
      }
      if (req.body.gender != '') {
        queryObj['gender'] = { $in: req.body.gender };
      }
      console.log(queryObj);
      let patient = await Patient.find(queryObj);
  
      if (!patient) {
        return res
          .status(404)
          .json({ errors: [{ msg: "patient Not Found" }] });
      }
  
      res.json(patient);
    } catch (e) {
      console.error(e.message);
      if (e.kind === "ObjectId") {
        return res.status(404).json({ msg: "patient Not Found" });
      }
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  });

// @route   POST api/patient/offline/register
// @desc    Register offline users
// @access  Public
router.post('/offline/register', [], async (req, res) => {
  let {
    firstName,
    middleName,
    lastName,
    email,
    age,
    gender,
    bloodGroup,
    pincode,
    phone,
    aadhaarNumber,
    abdymId,
    address,
    avtar,
    aadhaarphoto,
    appointmentData,
    uniquePatientId,
  } = req.body;

  try {
    let user = "" ;
    let newuser = false;
    let num = `${uniquePatientId}`;
    let checknum = await Patient.find({ uniquePatientId: num });
    if(checknum.length === 0) {
      user = new Patient({
        uniquePatientId: num
      });
      // save user
      await user.save();
      newuser = true;
    } else {
      user = checknum[0];
    }

    if (pincode) {
      let location = {
        type: 'Point',
        coordinates: [],
      };
      const coords = await getLatLngByZipcode(pincode);
      location.coordinates = coords;
      // console.log(coords);
      req.body.location = location;
    }
    let avtarfile = "";
    if (avtar.length !== 0) {
      let data = avtar;
      // Convert data to buffer
      let buffer = Buffer.from(data, 'base64');
      if (Buffer.isBuffer(buffer)) {
        let file = {
          fieldname: 'avtar',
          originalname: `profile-${moment()}.jpeg`,
          encoding: '7bit',
          mimetype: 'application/jpeg',
          buffer: buffer,
        };
        // console.log(file);
        const { headers } = req;
        // console.log(headers, file);
        let uploadedFiles = await uploads.UploadToCDNS(headers, file);

        if (uploadedFiles && uploadedFiles.length) {
          const files_delete = [];
          avtarfile = uploadedFiles[0].fileName;
          files_delete.push({
            fileName: user._id,
          });
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: PATIENT_DIR + user._id,
          });
          // console.log(movedFiles);
          if (movedFiles.status !== 200 || !movedFiles.data.success)
            throw new Error('Server Error. Please try again later.');
        } else {
          throw new Error('Server Error. Please try again later.');
        }
      }
    }

    let aadhaarfile = "";
    if (aadhaarphoto.length !== 0) {
      let data = aadhaarphoto;
      // Convert data to buffer
      let buffer = Buffer.from(data, 'base64');
      if (Buffer.isBuffer(buffer)) {
        let file = {
          fieldname: 'aadhaar',
          originalname: `aadhaar-${moment()}.jpeg`,
          encoding: '7bit',
          mimetype: 'application/jpeg',
          buffer: buffer,
        };
        // console.log(file);
        const { headers } = req;
        // console.log(headers, file);
        let uploadedFiles = await uploads.UploadToCDNS(headers, file);

        if (uploadedFiles && uploadedFiles.length) {
          const files_delete = [];
          aadhaarfile = uploadedFiles[0].fileName;
          files_delete.push({
            fileName: user._id,
          });
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: PATIENT_DIR + user._id,
          });
          // console.log(movedFiles);
          if (movedFiles.status !== 200 || !movedFiles.data.success)
            throw new Error('Server Error. Please try again later.');
        } else {
          throw new Error('Server Error. Please try again later.');
        }
      }
    }
    
    let { location } = req.body;
    let dob = moment().subtract(age, 'years').startOf('day').add(360, 'minutes');
    let updatedDetails = "";
    // let campdata = await Camp.findOne({ campId: appointmentData.campId }).populate('distname');
    if(newuser) {
      // updatedDetails = {
      //   firstName,
      //   lastName,
      //   email,
      //   dob,
      //   gender,
      //   bloodGroup,
      //   pincode,
      //   aadhaarNumber,
      //   abdymId,
      //   address,
      //   avtar: avtarfile,
      //   aadhaarphoto: aadhaarfile,
      //   location,
      //   age,
      //   campId: appointmentData.clinic_id || "1001", //appointmentData.campId
      //   district: "", // campdata.distname.distname
      //   campDate: moment().startOf('day').add(360, 'minutes'),
      //   mobile: phone,
      //   PatientId: uniquePatientId
      // };
      //simira registration
      const campTest = await Camp.findOne({_id:appointmentData.clinic_id});
      const dist = await District.findOne({_id:campTest.distname})
      // console.log('dist',dist)
      var d = new Date(),
      ds = d.toDateString();
      let newval = new Date(ds);
      let aptDt = moment(newval).add(8, 'hours').add(30, 'minutes').toISOString().split('.')[0] + 'Z';
      let endaptDt = moment(newval).add(9, 'hours').add(30, 'minutes').toISOString().split('.')[0] + 'Z';
      let simiraData = {
        countryCode:'91',
        mobile: phone.slice(3,13),
        email:email,
        designation:gender === 'Male'? 'Mr':'Miss',
        fullName: firstName +" "+ lastName,
        firstName,
        lastName,
        middleName,
        age:age,
        gender:gender,
        dob:moment(dob).format("YYYY-MM-DD"),
        pincode:pincode,
        patientType:'IP',
        isAppointmentRequest: 1,
        startDate: aptDt,
        endDate: endaptDt,
        area: address,
        city: "",
        labPatientId: uniquePatientId,
        billDetails:{
          totalAmount:"0",
          advance: "0",
          paymentType:"Cash",
          billDate: moment().toISOString(),
          organizationIdLH: 324559,
          testList:campTest.campTests,
          paymentList: [
            {
                paymentType: "Cash",
                paymentAmount: "",
                issueBank: ""
            }
        ]
        },
        
      }
      console.log(simiraData)
      axios
      .post(`http://localhost:5000/node/api/simiralab/LHRegisterBillAPI`, simiraData, {
        headers: {
          "Content-Type": "application/json",
        },
      })
      .then(async (resp) => {
        const { data } = resp;
        console.log(data);
        if(data.code !== 200) {
          return res.status(data.code).json(data.Error);
        } else { 
          updatedDetails={
            firstName,
            lastName,
            middleName,
            email,
            dob,
            gender,
            uniquePatientId,
            bloodGroup,
            pincode,
            aadhaarNumber,
            abdymId,
            address,
            avtar: avtarfile,
            aadhaarphoto: aadhaarfile,
            location,
            age,
            campId: campTest.campId || "1001", //appointmentData.campId
            district: dist.distname, // campdata.distname.distname
            campDate: campTest.campDate,
            mobile: phone,
            PatientId: uniquePatientId,
            simiraPatientId: data.patientId,
            simiraBillId:data.billId,
            simiraAppoinmentId:data.appointmentId
          }
         let updatedUser = await Patient.findOneAndUpdate(
            { _id: user._id },
            { $set: updatedDetails },
            { new: true }
          );

          fs.writeFileSync('public/offlinetest.txt', JSON.stringify(appointmentData), { flag: 'a' });
          // console.log(path);
          res.json(updatedUser);
        }
        // res.status(200).json(data);
      });        
     
    } else {
      updatedDetails = {
        address,
      };
    let updatedUser = await Patient.findOneAndUpdate(
      { _id: user._id },
      { $set: updatedDetails },
      { new: true }
    );

    fs.writeFileSync('public/offlinetest.txt', JSON.stringify(appointmentData), { flag: 'a' });
    // console.log(path);
    res.json(updatedUser);
    }

  } catch (e) {
    console.log(e.message);
    if (e.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'User not found' });
    }
    res
      .status(500)
      .json({ errors: [{ msg: `Server Error. Please try again later. ${e.message}` }] });
  }
});

  module.exports = router;


  // db.your_collection_name.deleteMany({ _id: { $ne: ObjectId("65a5169090d2e4342d942f73") } })


  

  // db.patients.updateOne(
  //   { _id: ObjectId("65a5169090d2e4342d942f73") }, 
  //   { $set: { campDate: new ISODate("2023-12-04T00:00:00Z") } }
  // )