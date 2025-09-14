const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");
const moment = require('moment');
const Camp = require("../../models/Camp");
const Patient = require("../../models/Patient");

// @route   POST api/campmaster
// @desc    Add New camp 
// @access  Private
router.post(
  "/",
//   [
//     check("title", "Title is required").not().isEmpty(),
//     check("category", "Category is required").not().isEmpty(),
//     check("video_url", "district url is required").not().isEmpty(),
//     check("description", "Discription is required").not().isEmpty(),
//   ],
  auth,
  async (req, res) => {
    // return errors if any
    // const errors = validationResult(req);
    // if (!errors.isEmpty()) {
    //   return res.status(400).json({ errors: errors.array() });
    // }

     const { campName } = req.body;
    try {
      // see if video exists
  
    let user = await Camp.findOne({ campName });

    if (user) {
      return res
        .status(400)
        .json({ errors: [{ msg: "campName already exists" }] });
    }
    let camps = await Camp.find({})
        //console.log(camps.length)
      let payload = req.body
      payload.campId = `101${camps.length+1}`;
      let camp = new Camp(payload);
      await camp.save();
      res.json(camp);
    } catch (e) {
      console.error("Error Creating camp", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  }
);

// @route   GET api/campmaster/:id
// @desc    Get camp by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    let camp = await Camp.findById(req.params.id).populate('statename').populate('distname');

    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp Not Found" }] });
    }

    res.send(camp);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   PUT api/campmaster
// @desc    Edit camp
// @access  Private
router.put("/:id",  auth, async (req, res) => {
  try {
    // see if camp exists
    let camp = await Camp.findById(req.params.id).populate('statename').populate('distname');

    if (!camp) {
      return res
        .status(404)
        .json({ errors: [{ msg: "camp Does not Exists" }] });
    }

    let updatedData = await Camp.findOneAndUpdate(
      { _id: camp._id },
      { $set: req.body },
      { new: true }
    );
    res.json(updatedData);
  } catch (e) {
    console.error("Error Updating camp:", e.message);
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   DELETE api/campmaster/:id
// @desc    Delete camp by id
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    let camp = await Camp.deleteOne({ _id: req.params.id });

    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp Not Found" }] });
    }

    res.json({ msg: "camp Deleted" });
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/campmaster
// @desc    Get camp
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    let camp = await Camp.find().populate('statename').populate('distname');

    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
    }

    res.json(camp);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/campmaster/districtwise/districtId
// @desc    Get camp by district
// @access  Private
router.get("/districtwise/:id", auth, async (req, res) => {
  try {
    console.log(req.params.id)
    let camp = await Camp.find({distname:{_id:req.params.id}}).populate('distname');

    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
    }

    res.json(camp);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// // @route   GET api/camp/mobile/category
// // @desc    Get camps pagination
// // @access  Private
// router.get("/mobile/category", auth, async (req, res) => {
//   try {
//     const page = parseInt(req.query.page) || 0;
//     // const limit = parseInt(req.query.limit) || 0;
//     const limit = 10;
//     const skipIndex = (page - 1) * limit;
//     let district = '';
//     let category = req.query.category_id;
//     if(category === "All") {
//       district = await district.find().populate('category').limit(limit).skip(skipIndex);
//     } else {
//       district = await district.find({category}).populate('category').limit(limit).skip(skipIndex);
//     }
//     let totallength = await district.countDocuments();
//     if (!district) {
//       return res.status(404).json({ errors: [{ msg: "district Not Found" }] });
//     }

//     res.json({success:true,data:district,page:page,perpage:limit, total: totallength});
//   } catch (e) {
//     console.error(e.message);
//     if (e.kind === "ObjectId") {
//       return res.status(404).json({ msg: "district Not Found" });
//     }
//     res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
//   }
// });


// router.post('/validate/title', auth, (req, res) =>
// {
//   let { value, id } = req.body;
//   // console.log(req.body)
//   district.findOne({ title: value })
//     .then((data) =>
//     {
//       if(id) {
//         district.findOne({ title: value })
//           .then((district) =>
//           {
//             if (district)
//             {
//               if(district._id == id) 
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

// router.get("/find/Distbycamp", auth, async (req, res) => {
//   console.log(req.body.campId)
//   try {
   
//     let camp = await Camp.findOne({campId:req.body.campId}).populate('distname');

//     if (!camp) {
//       return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
//     }

//     res.json(camp);
//   } catch (e) {
//     console.error(e.message);
//     if (e.kind === "ObjectId") {
//       return res.status(404).json({ msg: "camp Not Found" });
//     }
//     res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
//   }
// });

// @route   GET api/campmaster/find/campbystate/:id
// @desc    Get camp and by state
// @access  Private
router.get("/find/campbystate/:id",auth, async (req, res) => {
  
  try {
   
    let camp = await Camp.find({statename:req.params.id}).populate('distname')
// console.log(camp)
    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
    }
    let totalcamp = []
    for (let i = 0; i < camp.length; i++) {
      const element = camp[i];
      // console.log(element);
      let patient = await Patient.find({campId:element.campId}).count();
      // let male = await Patient.find({campId:element.campId}).count();
      totalcamp.push({count: patient, campId: element.campId});
    }
    // console.log(totalcamp)
    res.json({camp, totalcamp});
  } catch (e) {
    console.log(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/campmaster/find/campcaledar
// @desc    Get camp and by state
// @access  Private
router.post("/find/campcaledar",auth, async (req, res) => {
  console.log(req.body.sdate,req.body.edate)
  try {
    var queryObj = {};
    const agedayStart = moment(req.body.sdate)
    .add(330, 'minutes')
    .startOf('day');
  const agedayEnd = moment(req.body.edate).add(330, 'minutes').endOf('day');
      if (req.body.statename != '') {
        queryObj['statename'] = { $in: req.body.statename };
      }
      if (req.body.sdate != '' && req.body.edate !='') {
        queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
      }
      console.log(queryObj)
    let camp = await Camp.find(queryObj).populate('distname')
// console.log(camp)
    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
    }
    let totalcamp = []
    for (let i = 0; i < camp.length; i++) {
      const element = camp[i];
      // console.log(element);
      let patient = await Patient.find({campId:element.campId}).count();
      // let male = await Patient.find({campId:element.campId}).count();
      totalcamp.push({count: patient, campId: element.campId});
    }
    // console.log(totalcamp)
    res.json({camp, totalcamp});
  } catch (e) {
    console.log(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});


// @route   GET api/campmaster/find/campbystate/gender/:id
// @desc    Get  gender wise campuser  by state and campId
// @access  Private
router.get("/find/campbystate/gender/:id", async (req, res) => {
  // console.log(req.body.statename)
  try {
   
    let camp = await Camp.find({statename:req.params.id}).populate('distname')

    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
    }
    let totalcamp = []
    for (let i = 0; i < camp.length; i++) {
      const element = camp[i];
      console.log(element);
      let patient = await Patient.find({campId:element.campId}).count();
      let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
      let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
      totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female});
    }
    console.log(totalcamp)
    res.json({camp, totalcamp});
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});
// @route   GET api/campmaster/find/campbystate/children/:id
// @desc    Get  children wise campuser  by state and campId
// @access  Private
router.get("/find/campbystate/children/:id", async (req, res) => {
  // console.log(req.body.statename)
  try {
   
    let camp = await Camp.find({statename:req.params.id}).populate('distname')

    if (!camp) {
      return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
    }
    let totalcamp = []
    for (let i = 0; i < camp.length; i++) {
      const element = camp[i];
      console.log(element);
      let patient = await Patient.find({campId:element.campId}).count();
      let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
      totalcamp.push({count: patient, campId: element.campId,chidrenCount:children});
    }
    console.log(totalcamp)
    res.json({camp, totalcamp});
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "camp Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/campmaster/filter/campbystate/:id/:distname
// @desc    Get camp and by state
// @access  Private
// router.get("/filter/campbystate/:id", async (req, res) => {
//    console.log(req.query.distname)
//    console.log(req.query.sdate,req.query.edate)
  
//  try {
  
//   //  let camp = await Camp.find({statename:req.params.id,distname:req.query.distname,campDate:req.query.sdate}).populate('distname')

//   if(req.query.sdate == undefined){
//        // var str_array1 = req.body.date.split(',');
//        const agedayStart = moment(req.query.sdate)
//        .add(330, 'minutes')
//        .startOf('day');
//      const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');
//      console.log("dates",agedayStart,agedayEnd);
//      var queryObj = {};
//     //  queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
//      queryObj['statename'] = {$in: req.params.id};
//      queryObj['distname'] = { $in: req.query.distname };
//      console.log(queryObj)
//    let camp = await Camp.find(queryObj).populate('distname')
//    if (!camp) {
//      return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
//    }
//    let totalcamp = []
//    for (let i = 0; i < camp.length; i++) {
//      const element = camp[i];
//      // console.log(element);
//      let patient = await Patient.find({campId:element.campId}).count();
//      let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
//      let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
//      let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
//      totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
//    }
//    // console.log(totalcamp)
//    res.json({camp, totalcamp});
//   } else if(req.query.distname == undefined){
//         // var str_array1 = req.body.date.split(',');
//         const agedayStart = moment(req.query.sdate)
//         .add(330, 'minutes')
//         .startOf('day');
//       const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');
      
//       var queryObj = {};
//       queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
//       queryObj['statename'] = {$in: req.params.id};
//       // queryObj['distname'] = { $in: req.query.distname };
//     let camp = await Camp.find(queryObj).populate('distname')
//     if (!camp) {
//       return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
//     }
//     let totalcamp = []
//     for (let i = 0; i < camp.length; i++) {
//       const element = camp[i];
//       // console.log(element);
//       let patient = await Patient.find({campId:element.campId}).count();
//       let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
//       let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
//       let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
//       totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
//     }
//     // console.log(totalcamp)
//     res.json({camp, totalcamp});
//   }else if(req.query.sdate == undefined && req.query.edate == undefined && req.query.distname == undefined){
//     // var str_array1 = req.body.date.split(',');
//     const agedayStart = moment(req.query.sdate)
//     .add(330, 'minutes')
//     .startOf('day');
//   const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');
//   console.log("dates",agedayStart,agedayEnd);
//   var queryObj = {};
//   // queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
//   queryObj['statename'] = {$in: req.params.id};
//   // queryObj['distname'] = { $in: req.query.distname };
//   console.log(queryObj)
//  let camp = await Camp.find(queryObj).populate('distname')
// if (!camp) {
//   return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
// }
// let totalcamp = []
// for (let i = 0; i < camp.length; i++) {
//   const element = camp[i];
//   // console.log(element);
//   let patient = await Patient.find({campId:element.campId}).count();
//   let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
//   let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
//   let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
//   totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
// }
// // console.log(totalcamp)
// res.json({camp, totalcamp});
//   }else{

//     // var str_array1 = req.body.date.split(',');
//       const agedayStart = moment(req.query.sdate)
//         .add(330, 'minutes')
//         .startOf('day');
//       const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');

//       var queryObj = {};
//       queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
//       queryObj['statename'] = {$in: req.params.id};
//       queryObj['distname'] = { $in: req.query.distname };
//       console.log('else',queryObj)
//     let camp = await Camp.find(queryObj).populate('distname')
//     if (!camp) {
//       return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
//     }
//     let totalcamp = []
//     for (let i = 0; i < camp.length; i++) {
//       const element = camp[i];
//       // console.log(element);
//       let patient = await Patient.find({campId:element.campId}).count();
//       let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
//       let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
//       let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
//       totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
//     }
//     // console.log(totalcamp)
//     res.json({camp, totalcamp});
//   } 


//  } catch (e) {
//    console.error(e.message);
//    if (e.kind === "ObjectId") {
//      return res.status(404).json({ msg: "camp Not Found" });
//    }
//    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
//  }
// });


// @route   GET api/campmaster/filter/campbystate/:id/:distname
// @desc    Get camp and by state
// @access  Private
router.get("/filter/campbystate/:id", async (req, res) => {
  console.log(req.query.distname)
  console.log(req.query.sdate,req.query.edate)
  console.log(req.query.age)
 //  console.log("age",req.query.age[0],req.query.age[1])
try {
//console.log(!req.query.distname);
 if(!req.query.sdate && !req.query.edate && !req.query.age && !req.query.distname){
    console.log("not selected")
    var queryObj = {};
    queryObj['statename'] = {$in: req.params.id};
    console.log("allnot",queryObj)
    let camp = await Camp.find(queryObj).populate('distname')
    if (!camp) {
    return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
    }
    let totalcamp = []
    for (let i = 0; i < camp.length; i++) {
    const element = camp[i];
    console.log(element);
    let patient = await Patient.find({campId:element.campId}).count();
    let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
    let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
    let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
    totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
    }

    //console.log(totalcamp)
    res.json({camp, totalcamp});
 } else if(!req.query.sdate && !req.query.edate && !req.query.age){
  var queryObj = {};
  // queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
  queryObj['statename'] = {$in: req.params.id};
  queryObj['distname'] = { $in: req.query.distname };
  //  queryObj['age'] = { $gte: ageStart, $lte: ageEnd };
  console.log('onlydist',queryObj)
  let camp = await Camp.find(queryObj).populate('distname')
  if (!camp) {
  return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
  }
  let totalcamp = []
  for (let i = 0; i < camp.length; i++) {
  const element = camp[i];
  // console.log(element);
  let patient = await Patient.find({campId:element.campId}).count();
  let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
  let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
  let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
  totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
  }
  let patientBycamp = totalcamp.filter((d)=>d.count !== 0)
  console.log(patientBycamp.length)
  // console.log(totalcamp)
  res.json({camp, totalcamp,patientBycamp:totalcamp.length});
 } else if(!req.query.sdate && !req.query.edate && !req.query.distname){
  const ageStart = req.query.age[0];
  const ageEnd = req.query.age[1];
  console.log("dates",ageStart,ageEnd);
  var queryObj = {};
  // queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
  queryObj['statename'] = {$in: req.params.id};
  //queryObj['distname'] = { $in: req.query.distname };
  //queryObj['age'] = { $gte: ageStart, $lte: ageEnd };
  console.log('onlyage',queryObj)
  let camp = await Camp.find(queryObj).populate('distname')
  if (!camp) {
  return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
  }
  let totalcamp = []
  for (let i = 0; i < camp.length; i++) {
  const element = camp[i];
  // console.log(element);
  let patient = await Patient.find({campId:element.campId,age:{ $gte: ageStart, $lte: ageEnd }}).count();
  let male = await Patient.find({campId:element.campId,gender:'Male',age:{ $gte: ageStart, $lte: ageEnd }}).count();
  let female = await Patient.find({campId:element.campId,gender:'Female',age:{ $gte: ageStart, $lte: ageEnd }}).count();
  let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
  totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
  }
  let patientBycamp = totalcamp.filter((d)=>d.count !== 0)
  console.log(patientBycamp.length)
  // console.log(totalcamp)
  res.json({camp, totalcamp,patientBycamp:patientBycamp.length});
 } else if(!req.query.distname && !req.query.age){
  // var str_array1 = req.body.date.split(',');
  const agedayStart = moment(req.query.sdate)
    .add(330, 'minutes')
    .startOf('day');
  const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');

  // const ageStart = req.query.age[0];
  // const ageEnd = req.query.age[1];
  // console.log("dates",ageStart,ageEnd);
  var queryObj = {};
  queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
  queryObj['statename'] = {$in: req.params.id};
 // queryObj['distname'] = { $in: req.query.distname };
  //  queryObj['age'] = { $gte: ageStart, $lte: ageEnd };
  console.log('onlyDATE',queryObj)
  let camp = await Camp.find(queryObj).populate('distname')
  if (!camp) {
  return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
  }
  let totalcamp = []
  for (let i = 0; i < camp.length; i++) {
  const element = camp[i];
  // console.log(element);
  let patient = await Patient.find({campId:element.campId}).count();
  let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
  let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
  let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
  totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
  }
  let patientBycamp = totalcamp.filter((d)=>d.count !== 0)
  console.log(patientBycamp.length)
  // console.log(totalcamp)
  res.json({camp, totalcamp,patientBycamp:totalcamp.length});
 } else if(!req.query.sdate && !req.query.edate){
    // var str_array1 = req.body.date.split(',');
    //   const agedayStart = moment(req.query.sdate)
    //   .add(330, 'minutes')
    //   .startOf('day');
    // const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');
    // console.log("dates",agedayStart,agedayEnd);
    const ageStart = req.query.age[0];
     const ageEnd = req.query.age[1];
     console.log("dates",ageStart,ageEnd);
    var queryObj = {};
   //  queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
    queryObj['statename'] = {$in: req.params.id};
    queryObj['distname'] = { $in: req.query.distname };
    // queryObj['age'] = { $gte: ageStart, $lte: ageEnd };
    console.log('sded',queryObj)
  let camp = await Camp.find(queryObj).populate('distname')
  if (!camp) {
    return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
  }
  let totalcamp = []
  for (let i = 0; i < camp.length; i++) {
    const element = camp[i];
    // console.log(element);
    let patient = await Patient.find({campId:element.campId,age:{ $gte: ageStart, $lte: ageEnd }}).count();
    let male = await Patient.find({campId:element.campId,gender:'Male',age:{ $gte: ageStart, $lte: ageEnd }}).count();
    let female = await Patient.find({campId:element.campId,gender:'Female',age:{ $gte: ageStart, $lte: ageEnd }}).count();
    let children = await Patient.find({campId:element.campId,age: {$gte: ageStart, $lte: ageEnd}}).count();
    totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
  }
  let patientBycamp = totalcamp.filter((d)=>d.count !== 0)
    console.log(patientBycamp.length)
  // console.log(totalcamp)
  res.json({camp, totalcamp,patientBycamp:patientBycamp.length});
 } else if(!req.query.distname){
       // var str_array1 = req.body.date.split(',');
       const agedayStart = moment(req.query.sdate)
       .add(330, 'minutes')
       .startOf('day');
     const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');
     const ageStart = req.query.age[0];
     const ageEnd = req.query.age[1];
     console.log("dates",ageStart,ageEnd);
     var queryObj = {};
     queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
     queryObj['statename'] = {$in: req.params.id};
     // queryObj['distname'] = { $in: req.query.distname };
    //  queryObj['age'] = { $gte: ageStart, $lte: ageEnd };
    console.log('dist',queryObj)
   let camp = await Camp.find(queryObj).populate('distname')
   if (!camp) {
     return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
   }
   let totalcamp = []
   for (let i = 0; i < camp.length; i++) {
     const element = camp[i];
     // console.log(element);
     let patient = await Patient.find({campId:element.campId,age:{ $gte: ageStart, $lte: ageEnd }}).count();
     let male = await Patient.find({campId:element.campId,gender:'Male',age:{ $gte: ageStart, $lte: ageEnd }}).count();
     let female = await Patient.find({campId:element.campId,gender:'Female',age:{ $gte: ageStart, $lte: ageEnd }}).count();
     let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
     totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
   }
   let patientBycamp = totalcamp.filter((d)=>d.count !== 0)
    console.log(patientBycamp.length)
   // console.log(totalcamp)
   res.json({camp, totalcamp,patientBycamp:patientBycamp.length});
 } else if(!req.query.age){ 
   const agedayStart = moment(req.query.sdate)
   .add(330, 'minutes')
   .startOf('day');
  const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');

 // const ageStart = req.query.age[0];
 // const ageEnd = req.query.age[1];
 // console.log("dates",ageStart,ageEnd);
 var queryObj = {};
 queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
 queryObj['statename'] = {$in: req.params.id};
 queryObj['distname'] = { $in: req.query.distname };
 // queryObj['age'] = { $gte: ageStart, $lte: ageEnd };
 console.log('age',queryObj)
let camp = await Camp.find(queryObj).populate('distname')
if (!camp) {
 return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
}
let totalcamp = []
for (let i = 0; i < camp.length; i++) {
 const element = camp[i];
 // console.log(element);
 let patient = await Patient.find({campId:element.campId}).count();
 let male = await Patient.find({campId:element.campId,gender:'Male'}).count();
 let female = await Patient.find({campId:element.campId,gender:'Female'}).count();
 let children = await Patient.find({campId:element.campId,age: {$lt: 18}}).count();
 totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
}
let patientBycamp = totalcamp.filter((d)=>d.count !== 0)
    console.log(patientBycamp.length)
// console.log(totalcamp)
res.json({camp, totalcamp,patientBycamp:totalcamp.length});
 } 
 else{
   // var str_array1 = req.body.date.split(',');
     const agedayStart = moment(req.query.sdate)
       .add(330, 'minutes')
       .startOf('day');
     const agedayEnd = moment(req.query.edate).add(330, 'minutes').endOf('day');

     const ageStart = req.query.age[0];
     const ageEnd = req.query.age[1];
     console.log("dates",ageStart,ageEnd);
     var queryObj = {};
     queryObj['campDate'] = { $gte: agedayStart, $lte: agedayEnd };
     queryObj['statename'] = {$in: req.params.id};
     queryObj['distname'] = { $in: req.query.distname };
    //  queryObj['age'] = { $gte: ageStart, $lte: ageEnd };
     console.log('all',queryObj)
   let camp = await Camp.find(queryObj).populate('distname')
   if (!camp) {
     return res.status(404).json({ errors: [{ msg: "camp details Not Found" }] });
   }
   let totalcamp = []
   for (let i = 0; i < camp.length; i++) {
     const element = camp[i];
     // console.log(element);
     let patient = await Patient.find({campId:element.campId,age:{ $gte: ageStart, $lte: ageEnd }}).count();
     let male = await Patient.find({campId:element.campId,gender:'Male',age:{ $gte: ageStart, $lte: ageEnd }}).count();
     let female = await Patient.find({campId:element.campId,gender:'Female',age:{ $gte: ageStart, $lte: ageEnd }}).count();
     let children = await Patient.find({campId:element.campId,age: {$gte: '00', $lte: '18'}}).count();
     totalcamp.push({count: patient, campId: element.campId,maleCount:male,femaleCount:female,chidrenCount:children});
   }
   let patientBycamp = totalcamp.filter((d)=>d.count !== 0)
    console.log(patientBycamp.length)
   // console.log(totalcamp)
   res.json({camp, totalcamp,patientBycamp:patientBycamp.length});
 } 


} catch (e) {
  console.error(e.message);
  if (e.kind === "ObjectId") {
    return res.status(404).json({ msg: "camp Not Found" });
  }
  res.status(500).json({ errors: [{ msg: "Server Error. Please try again later. " + e.message }] });
}
});

module.exports = router;
