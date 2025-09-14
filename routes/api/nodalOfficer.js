const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");

const NodalOfficer = require("../../models/NodalOfficer");

// @route   POST api/nodalOfficermaster
// @desc    Add New nodalOfficer 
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

     const { name,email, phone } = req.body;
    try {
      // see if video exists
      let user = await NodalOfficer.findOne({ name });

    if (user) {
      return res
        .status(400)
        .json({ errors: [{ msg: "name already exists" }] });
    }
    
      let payload = req.body
      let nodalOfficer = new NodalOfficer(payload);
      await nodalOfficer.save();
      res.json(nodalOfficer);
    } catch (e) {
      console.error("Error Creating nodalOfficer", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  }
);

// @route   GET api/nodalOfficermaster/:id
// @desc    Get nodalOfficer by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    let nodalOfficer = await NodalOfficer.findById(req.params.id).populate('statename').populate('distname');

    if (!nodalOfficer) {
      return res.status(404).json({ errors: [{ msg: "nodalOfficer Not Found" }] });
    }

    res.send(nodalOfficer);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "nodalOfficer Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   PUT api/nodalOfficermaster
// @desc    Edit nodalOfficer
// @access  Private
router.put("/:id",  auth, async (req, res) => {
  try {
    // see if nodalOfficer exists
    let nodalOfficer = await NodalOfficer.findById(req.params.id).populate('statename').populate('distname');

    if (!nodalOfficer) {
      return res
        .status(404)
        .json({ errors: [{ msg: "nodalOfficer Does not Exists" }] });
    }

    let updatedData = await NodalOfficer.findOneAndUpdate(
      { _id: nodalOfficer._id },
      { $set: req.body },
      { new: true }
    );
    res.json(updatedData);
  } catch (e) {
    console.error("Error Updating nodalOfficer:", e.message);
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   DELETE api/nodalOfficermaster/:id
// @desc    Delete nodalOfficer by id
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    let nodalOfficer = await NodalOfficer.deleteOne({ _id: req.params.id });

    if (!nodalOfficer) {
      return res.status(404).json({ errors: [{ msg: "nodalOfficer Not Found" }] });
    }

    res.json({ msg: "nodalOfficer Deleted" });
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "nodalOfficer Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/nodalOfficermaster
// @desc    Get nodalOfficer
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    let nodalOfficer = await NodalOfficer.find().populate('statename').populate('distname');

    if (!nodalOfficer) {
      return res.status(404).json({ errors: [{ msg: "nodalOfficer details Not Found" }] });
    }

    res.json(nodalOfficer);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "nodalOfficer Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/nodalOfficermaster/statewise/stateid
// @desc    Get nodalofficer by state
// @access  Private
router.get("/statewise/:id", auth, async (req, res) => {
  try {
    console.log(req.params.id)
    let nodalOfficer = await NodalOfficer.find({statename:{_id:req.params.id}}).populate('statename').populate('distname');

    if (!nodalOfficer) {
      return res.status(404).json({ errors: [{ msg: "nodalOfficer details Not Found" }] });
    }

    res.json(nodalOfficer);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "nodalOfficer Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// // @route   GET api/nodalOfficer/mobile/category
// // @desc    Get nodalOfficers pagination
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


module.exports = router;
