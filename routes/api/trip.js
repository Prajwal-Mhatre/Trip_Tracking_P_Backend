const express = require("express");
const auth = require("../../middleware/auth");
const router = express.Router();
const { check, validationResult } = require("express-validator/check");
const multer = require("multer");
const uploads = require("./uploads");
const Trip = require("../../models/Trip");
const moment = require('moment');
const { default: mongoose } = require("mongoose");
const Vehicle = require("../../models/Vehicle");
const TRIP_DIR = "public/trip/";

// @route   POST api/trip
// @desc    Add New trip
// @access  Private
router.post(
  "/",
  multer({ storage: multer.memoryStorage() }).any(),
  auth,
  async (req, res) => {
    try {
      console.log("Request Headers:", req.headers);
      console.log("Request Files:", req.files);
      console.log("Request Body:", req.body);

      let {
        supervisor,
        project,
        vehicle,
        material,
        weight,
        reciept1Number,
        driverName,
        adminUser,
        tripCreatedBy,
      } = req.body;

      let startDate = new Date();
      let tripStatus = "Pending";

      // Check if receipt number exists
      console.log("Checking existing receipt number...");
      let reciept1Numbercheck = await Trip.findOne({ reciept1Number });
      if (reciept1Numbercheck) {
        return res
          .status(400)
          .json({ errors: [{ msg: "Reciept Number is already exist" }] });
      }

      const { headers, files } = req;
      if (files && files.length) {
        console.log("Files received for upload:", files);

        let driverLicence = "";
        let uploadedFiles = await uploads.UploadToCDN(files);

        if (uploadedFiles && uploadedFiles.length) {
          console.log("Uploaded Files:", uploadedFiles);

          for (let i = 0; i < uploadedFiles.length; i++) {
            if (uploadedFiles[i].fieldName === "driverLicence") {
              driverLicence = uploadedFiles[i].fileName;
            }
          }
        } else {
          throw new Error("Failed to upload files to CDN");
        }

        // Create payload for trip
        const payload = new Trip({
          supervisor,
          project,
          vehicle,
          material,
          weight,
          startDate,
          reciept1Number,
          driverName,
          driverLicence,
          tripStatus,
          adminUser,
          tripCreatedBy,
        });

        console.log("Saving trip to database...");
        const newTrip = await payload.save();

        if (newTrip._id) {
          console.log("Trip saved successfully:", newTrip);

          const files_delete = [];
          const movedFiles = await uploads.MoveDeleteFiles({
            moveFiles: uploadedFiles,
            deleteFiles: files_delete,
            destDir: TRIP_DIR + newTrip._id,
          });

          if (movedFiles.status === 200 && movedFiles.data.success) {
            return res.json(newTrip);
          } else {
            throw new Error("Failed to move/delete files");
          }
        } else {
          throw new Error("Failed to save trip");
        }
      } else {
        return res.status(400).json({ errors: [{ msg: "Please select an image" }] });
      }
    } catch (e) {
      console.error("Error Creating Trip:", e.message);
      res
        .status(500)
        .json({ errors: [{ msg: "Server Error. Please try again later: " + e.message }] });
    }
  }
);

// @route   PUT api/trip
// @desc    Edit trip
// @access  Private
router.put("/:id", multer().any(), auth, async (req, res) => {
  try {
    // see if trip exists
    let trip = await Trip.findById(req.params.id);

    if (!trip || !trip._id) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Trip Not Found" }] });
    }

    let {
      // recieptPic2 
      reciept2Number,
      tripCloseBy
    } = req.body;
    let endDate = new Date();
    let tripStatus = 'Completed'
    console.log("Checking existing receipt number...");
    let reciept2Numbercheck = await Trip.findOne({ reciept2Number });
    if (reciept2Numbercheck) {
      return res
        .status(400)
        .json({ errors: [{ msg: "Reciept Number is already exist" }] });
    }
    const { files } = req;
    if (files && files.length) {
      let uploadedFiles = await uploads.UploadToCDN(files);
      if (uploadedFiles && uploadedFiles.length) {
        const files_delete = [];

        if (uploadedFiles[0].fieldName === "recieptPic2") {
          recieptPic2 = uploadedFiles[0].fileName;
          files_delete.push({
            fileName: trip.recieptPic2,
          });
        }

        const movedFiles = await uploads.MoveDeleteFiles({
          moveFiles: uploadedFiles,
          deleteFiles: files_delete,
          destDir: TRIP_DIR + trip._id,
        });
        if (movedFiles.status !== 200 || !movedFiles.data.success)
          throw new Error("Server Error. Please try again later.");
      } else {
        throw new Error("Server Error. Please try again later.");
      }
    }

    let updatedSpecialist = await Trip.findOneAndUpdate(
      { _id: trip._id },
      {
        $set: {
          endDate,
          // recieptPic2,
          reciept2Number,
          tripStatus,
          tripCloseBy
        },
      },
      { new: true }
    );
    res.json(updatedSpecialist);
  } catch (e) {
    console.error("Error Updating Trip:", e.message);
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   DELETE api/trip/:id
// @desc    Delete trip by id
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    let deletedSpecialist = await Trip.findOneAndDelete(
      { _id: req.params.id },
      {
        projection: { _id: 1 },
      }
    );

    if (!deletedSpecialist || !deletedSpecialist._id) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Trip Not Found" }] });
    } else {
      const dirs_to_delete = [];
      dirs_to_delete.push({
        dirName: TRIP_DIR + deletedSpecialist._id,
      });
      const dirDelete = await uploads.MoveDeleteFiles({
        dirs_to_delete,
      });
      if (dirDelete.status !== 200 || !dirDelete.data.success)
        throw new Error("Server Error. Please try again later.");
      res.json({ msg: "Trip Deleted" });
    }
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "Trip Not Found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/trip/:id
// @desc    Get trip by id
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    let trip = await Trip.findById(req.params.id).populate('supervisor').populate('adminUser').populate('project')
      .populate({
        path: 'vehicle', // Populating the vehicle field
        populate: {
          path: 'vendorName', // Now populate the vendor details inside the vehicle
          model: 'vendor' // The model to populate (assuming 'Vendor' is the name of the model)
        }
      });
    // .populate('vehicle');

    if (!trip) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Trip Not Found" }] });
    }

    res.send(trip);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "Trip Not Found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/trip
// @desc    Get specialists
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    let trip = await Trip.find()
      .populate(
        {
          path: 'supervisor',
          select: 'role superviserName'
        }).populate({
          path: 'adminUser',
          select: 'role firstName '
        })
      .populate({
        path: 'project',
        select: 'name loadingPoint unloadingPoint'
      })
      .populate({
        path: 'vehicle', // Populating the vehicle field
        populate: {
          path: 'vendorName', // Now populate the vendor details inside the vehicle
          select: "companyName"
        }
      });
    // .populate('vehicle');

    if (!trip) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Trip Not Found" }] });
    }

    res.json(trip);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "Trip Not Found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});

// @route   GET api/trip by Supervisor
// @desc    Get specialists
// @access  Private
router.get("/bySupervisor/:id", auth, async (req, res) => {
  try {
    let trip = await Trip.find({ supervisor: req.params.id })
      .populate(
        {
          path: 'supervisor',
          select: 'role superviserName'
        })
      .populate({
        path: 'project',
        select: 'name loadingPoint unloadingPoint'
      })
      .populate({
        path: 'vehicle', // Populating the vehicle field
        populate: {
          path: 'vendorName', // Now populate the vendor details inside the vehicle
          select: "companyName"
        }
      });
    // .populate('vehicle');

    if (!trip) {
      return res
        .status(404)
        .json({ errors: [{ msg: "Trip Not Found" }] });
    }

    res.json(trip);
  } catch (e) {
    console.error(e.message);
    if (e.kind === "ObjectId") {
      return res.status(404).json({ msg: "Trip Not Found" });
    }
    res
      .status(500)
      .json({ errors: [{ msg: "Server Error. Please try again later." }] });
  }
});


//testing
// router.post('/byperiod', async (req, res) => {
//   console.log('appointment/fmc/byPeriod => req.body : ', req.body);

//   const { vendorId, startDate, endDate, project, status } = req.body;
//   const criterion = req.body.criterion || {};
//   const columns = req.body.columns || {};

//   // Build dynamic query
//   const query = { ...criterion };

//   if (startDate && endDate) {
//     query.startDate = {
//       $gte: moment(startDate).add(330, 'minutes').startOf('day').toDate(),
//       $lte: moment(endDate).add(330, 'minutes').endOf('day').toDate(),
//     };
//   }

//   if (project) {
//     query.project = project; // Assuming project ID is passed in the request
//   }

//   if (status) {
//     query.tripStatus = status;
//   }
//   console.log(req.body.vendorId);
//   try {
//     // Step 1: Find vehicles for the given vendorId


//     const vehicles = await Vehicle.find({ vendorName: new mongoose.Types.ObjectId(vendorId) }); // Ensure `vendorName` is referencing `Vendor` collection
// console.log(vehicles,'vv');

//     if (!vehicles || vehicles.length === 0) {
//       return res.status(404).json({ errors: [{ msg: 'No vehicles found for the given vendor' }] });
//     }

//     // Extract vehicle IDs
//     const vehicleIds = vehicles.map((vehicle) => vehicle._id);

//     // Step 2: Add vehicle filter to the query
//     query.vehicle = { $in: vehicleIds };

//     // Step 3: Query Trips with the updated query
//     const trips = await Trip.find(query, columns)
//       .populate('supervisor')
//       .populate('adminUser')
//       .populate('project')
//       .populate({
//         path: 'vehicle',
//         populate: {
//           path: 'vendorName',
//           model: 'vendor', // Assuming Vendor is the correct model name
//         },
//       });

//     if (!trips || trips.length === 0) {
//       return res.status(404).json({ errors: [{ msg: 'No trips found for the given vendor' }] });
//     }

//     res.json(trips);
//   } catch (error) {
//     console.error('Error fetching trips by vendor:', error.message);
//     res.status(500).json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
//   }
// });

//final
router.post('/byperiod', auth, async (req, res) => {
  console.log('appointment/fmc/byPeriod => req.body : ', req.body);

  const { vendorId, startDate, endDate, project, status, criterion = {}, columns = {} } = req.body;

  // Initialize query with any predefined criteria
  const query = { ...criterion };

  // Add dynamic filters based on the request body
  if (startDate) {
    query.startDate = { $gte: moment(startDate).add(330, 'minutes').startOf('day').toDate() };
  }
  if (endDate) {
    query.startDate = query.startDate || {};
    query.startDate.$lte = moment(endDate).add(330, 'minutes').endOf('day').toDate();
  }
  if (project) {
    query.project = project; // Assuming `project` is the field name in the Trip schema
  }
  if (status) {
    query.tripStatus = status; // Assuming `tripStatus` is the correct field name in the Trip schema
  }

  try {
    // Handle vendorId filtering
    if (vendorId) {
      if (!mongoose.Types.ObjectId.isValid(vendorId)) {
        return res.status(400).json({ errors: [{ msg: 'Invalid vendor ID' }] });
      }

      // Find vehicles associated with the given vendorId
      const vehicles = await Vehicle.find({ vendorName: vendorId });
      console.log('Vehicles:', vehicles);

      if (!vehicles || vehicles.length === 0) {
        return res.status(404).json({ errors: [{ msg: 'No vehicles found for the given vendor' }] });
      }

      // Extract vehicle IDs and add to the query
      const vehicleIds = vehicles.map((vehicle) => vehicle._id);
      query.vehicle = { $in: vehicleIds };
    }

    // Execute the query to find trips
    const trips = await Trip.find(query, columns).populate(
      {
        path: 'supervisor',
        select: 'role superviserName'
      }).populate({
        path: 'adminUser',
        select: 'role firstName '
      })
    .populate({
      path: 'project',
      select: 'name loadingPoint unloadingPoint'
    })
    .populate({
      path: 'vehicle', // Populating the vehicle field
      populate: {
        path: 'vendorName', // Now populate the vendor details inside the vehicle
        select: "companyName"
      }
    });

    if (!trips || trips.length === 0) {
      return res.status(400).json({ errors: [{ msg: 'No trips found matching the criteria' }] });
    }

    res.json(trips);
  } catch (error) {
    console.error('Error fetching trips:', error.message);
    res.status(500).json({ errors: [{ msg: 'Server Error. Please try again later.' }] });
  }
});


module.exports = router;
