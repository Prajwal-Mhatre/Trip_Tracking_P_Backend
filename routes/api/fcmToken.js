const express = require("express");
const config = require("config");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");

const FCMToken = require("../../models/FCMToken");

// @route   POST api/FCMToken
// @desc    Register Token against user
// @access  Public
router.post(
  "/:userId",
  [check("token", "FCM token is required").not().isEmpty()],
  async (req, res) => {
    // return errors if any
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { userId } = req.params;
    const { token } = req.body;

    try {
      // see if user exists
      let fcmToken = await FCMToken.findOne({ userId });

      if (fcmToken && fcmToken.token && fcmToken.token.length) {
        const tokenObj = {
          is_active: true,
          userType: token.userType,
          device_type: token.device_type,
          device_token: token.device_token,
        };
        // fcmToken.userType = token.userType;
        // fcmToken.token.push(obj);
        // await fcmToken.save();
        fcmToken = await FCMToken.findByIdAndUpdate(
          { _id: fcmToken._id },
          {
            $set: {
              userType: token.userType,
              token: tokenObj,
            },
          },
          { new: true }
        );
        return res.status(200).json({ fcmToken });
      }

      fcmToken = new FCMToken({ userId, token, userType: token.userType });
      await fcmToken.save();
      res.json({ fcmToken });
    } catch (e) {
      console.error("Error Creating FCMToken", e.message);
      res
        .status(500)
        .json({ errors: [{ msg: "Server Error. Please try again later." }] });
    }
  }
);

// @route   GET api/FCMToken/:userId
// @desc    Get FCMToken
// @access  Public
router.get("/:userId", async (req, res) => {
  try {
    let fcmToken = await FCMToken.find({ userId: req.params.userId });

    if (!fcmToken) {
      return res
        .status(404)
        .json({ errors: [{ msg: "fcmToken does not exists" }] });
    }

    res.send(fcmToken);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "fcmToken not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   DELETE api/FCMToken/:id
// @desc    Delete FCMToken by userId
// @access  Private
router.delete("/:userId", auth, async (req, res) => {
  try {
    let fcmToken = await FCMToken.deleteOne({ userId: req.params.userId });

    if (!fcmToken) {
      return res
        .status(404)
        .json({ errors: [{ msg: "FCMToken does not exists" }] });
    }

    res.json({ msg: "FCMToken Deleted" });
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "FCMToken not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/FCMToken
// @desc    Get FCMToken
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    let fcmToken = await FCMToken.find();

    if (!fcmToken) {
      return res
        .status(404)
        .json({ errors: [{ msg: "FCMToken does not exists" }] });
    }

    res.json(fcmToken);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "FCMToken not found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

module.exports = router;
