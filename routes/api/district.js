const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");

const District = require("../../models/District");

// @route   POST api/districtmaster
// @desc    Add New district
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

    const { distname } = req.body;
    try {
      // see if video exists
    //   let video = await district.findOne({ category });

    //   if (district) {
    //     return res
    //       .status(404)
    //       .json({ errors: [{ msg: "districts Already Exists" }] });
    //   }
    let user = await District.findOne({ distname });

    if (user) {
      return res
        .status(400)
        .json({ errors: [{ msg: "district already exists" }] });
    }

      let payload = req.body;
      let district = new District(payload);
      await district.save();
      res.json(district);
    } catch (e) {
      console.error("Error Creating district", e.message);
      res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  }
);

// @route   GET api/district/:id
// @desc    Get district by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    let district = await District.findById(req.params.id).populate('statename');

    if (!district) {
      return res.status(404).json({ errors: [{ msg: "district Not Found" }] });
    }

    res.send(district);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "district Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   PUT api/districtmaster
// @desc    Edit district
// @access  Private
router.put("/:id",  auth, async (req, res) => {
  try {
    // see if district exists
    let district = await District.findById(req.params.id).populate('statename');

    if (!district) {
      return res
        .status(404)
        .json({ errors: [{ msg: "district Does not Exists" }] });
    }

    let updatedData = await District.findOneAndUpdate(
      { _id: district._id },
      { $set: req.body },
      { new: true }
    );
    res.json(updatedData);
  } catch (e) {
    console.error("Error Updating district:", e.message);
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   DELETE api/districtmaster/:id
// @desc    Delete district by id
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    let district = await District.deleteOne({ _id: req.params.id });

    if (!district) {
      return res.status(404).json({ errors: [{ msg: "district Not Found" }] });
    }

    res.json({ msg: "district Deleted" });
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "district Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/districtmaster
// @desc    Get districts
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    let district = await District.find().populate('statename');

    if (!district) {
      return res.status(404).json({ errors: [{ msg: "district details Not Found" }] });
    }

    res.json(district);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "district Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});
// @route   GET api/districtmaster/statewise/stateid
// @desc    Get districts by state
// @access  Private
router.get("/statewise/:id", auth, async (req, res) => {
  try {
    console.log(req.params.id)
    let district = await District.find({statename:{_id:req.params.id}}).populate('statename');

    if (!district) {
      return res.status(404).json({ errors: [{ msg: "district details Not Found" }] });
    }

    res.json(district);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "district Not Found" });
    }
    res.status(500).json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// // @route   GET api/district/mobile/category
// // @desc    Get districts pagination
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
