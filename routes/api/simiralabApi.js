const express = require("express");
const auth = require("../../middleware/auth");
const router = express.Router();
const axios = require("axios");
const config = require("config");
const sasmiraLabUrl = config.get("sasmiraLabUrl");
const sasmiraLabToken = config.get("sasmiraLabToken");
const simiraWalletUrl = config.get("simiraWalletUrl")
// const Pathology = require("../../models/Pathology");
// const cron = require('node-cron');

// @route   Post api/simiralab/patientRegister
// @desc    Post Sasmira Lab Tests patient registration
// @access  Private
router.post("/patientRegister", async (req, res) => {
    const data = req.body;
    // console.log('data',data)
    axios
      .post(`${sasmiraLabUrl}/patientRegister/${sasmiraLabToken}/`, data, {
        headers: {
          "Content-Type": "application/json",
        },
      })
      .then((resp) => {
        const { data } = resp;
        // console.log(resp)
        res.status(200).json(data);
      })
      .catch((sasmiraError) => {
        console.log("Sasmira Lab Register Patient Api error =====>>>>> ", sasmiraError);
        res.status(500).json({
          errors: [{ msg: "Server Error. Error getting sasmira test list api."}],
        });
      });
});

// @route   Post api/simiralab/LHRegisterBillAPI
// @desc    Post Sasmira Lab Tests patient Appoinment with Billing
// @access  Private
router.post("/LHRegisterBillAPI", async (req, res) => {
  const data = req.body;
  console.log('data',data)
  axios
    .post(`${sasmiraLabUrl}/LHRegisterBillAPI/${sasmiraLabToken}/`, data, {
      headers: {
        "Content-Type": "application/json",
      },
    })
    .then((resp) => {
      const { data } = resp;
      // console.log(resp)
      res.status(200).json(data);
    })
    .catch((sasmiraError) => {
      console.log("Sasmira Lab Patient Appoinment with Bill Api error =====>>>>> ", sasmiraError);
      res.status(500).json({
        errors: [{ msg: "Server Error. Error getting sasmira test  api.",sasmiraError}],
      });
    });
});
// @route   Post api/simiralab/appointmentDismissAPI
// @desc    Post Sasmira Lab Tests Cancel patient Appoinment with Billing
// @access  Private
router.post("/appointmentDismissAPI", auth, async (req, res) => {
  const data = req.body;
  console.log('data',data)
  axios
    .post(`${sasmiraLabUrl}/appointmentDismissAPI/${sasmiraLabToken}/`, data, {
      headers: {
        "Content-Type": "application/json",
      },
    })
    .then((resp) => {
      const { data } = resp;
      // console.log(resp)
      res.status(200).json(data);
    })
    .catch((sasmiraError) => {
      console.log("Sasmira Lab Patient Appoinment with Bill Api error =====>>>>> ", sasmiraError);
      res.status(500).json({
        errors: [{ msg: "Server Error. Error getting sasmira test  api."}],
      });
    });
});
// @route   Post api/simiralab/appointmentConfirmAPI
// @desc    Post Sasmira Lab Tests patient Appoinment with Billing Confirm
// @access  Private
router.post("/appointmentConfirmAPI", auth, async (req, res) => {
  const data = req.body;
  console.log('data',data)
  axios
    .post(`${sasmiraLabUrl}/appointmentConfirmAPI/${sasmiraLabToken}/`, data, {
      headers: {
        "Content-Type": "application/json",
      },
    })
    .then((resp) => {
      const { data } = resp;
      // console.log(resp)
      res.status(200).json(data);
    })
    .catch((sasmiraError) => {
      console.log("Sasmira Lab Patient Appoinment with Bill Confirm Api error =====>>>>> ", sasmiraError);
      res.status(500).json({
        errors: [{ msg: "Server Error. Error getting sasmira test  api."}],
      });
    });
});




// @route   GET api/simiralab/getAllTests
// @desc    Get all Sasmira Lab Tests And Profiles
// @access  Private
// "sasmiraLabToken": "61def63c-14c4-11ee-bee2-5f7a74910ebe",
router.get("/getAllTests",  async (req, res) => {
    axios
      .get(sasmiraLabUrl + "/getAllTestsAndProfiles/?token="+sasmiraLabToken, {
        headers: {
          "Content-Type": "application/json",
        },
      })
      .then((sasmiraData) => {
        const { status, data } = sasmiraData;
        res.status(200).json(data);
      })
      .catch((sasmiraError) => {
        console.log("Sasmira Lab Api Get All Testd error =====>>>>> ", sasmiraError);
        res.status(500).json({
          errors: [{ msg: "Server Error. Error getting sasmira test list api." }],
        });
      });
});
// @route   GET api/simiralab/GetWalletBalance
// @desc    Get Wallet Balance For Prepaid Test
// @access  Private
router.get("/GetWalletBalance", auth,async (req, res) => {
  axios
    .get(
      simiraWalletUrl + "/getOrganizationDueDetailsMobileAPI/?token="+sasmiraLabToken + "&orgId=324559",
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    )
    .then((response) => {
      const { status, data } = response;
      res.status(200).json(data);
    })
    .catch((thyError) => {
      console.log("Simira Get Wallet Balance error =====>>>>> ", thyError);
      res.status(500).json({
        errors: [{ msg: "Server Error. Error fetching Simira Wallet Balance." }],
      });
    });
});

router.get("/getOrderStatusAPI",async (req, res) => {
  axios
    .get(
      simiraWalletUrl + "/getOrderStatusAPI/?token="+sasmiraLabToken + "&billId=16197",
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    )
    .then((response) => {
      const { status, data } = response;
      let tempArr=[]
    data.reportDetails.map((item)=>{
     tempArr.push({testName: item['Test Name'], result: item.reportFormatAndValues})
    })
    console.log(tempArr)
      res.status(200).json(tempArr);
    })
    .catch((thyError) => {
      console.log("Simira Get Wallet Balance error =====>>>>> ", thyError);
      res.status(500).json({
        errors: [{ msg: "Server Error. Error fetching Simira Wallet Balance." }],
      });
    });
});


// cron.schedule('30 15 * * *', () => {
//   console.log('fetch data');
//   fetchData();

// });

// const fetchData = async ()=>{

//   let users = await Pathology.find({
//     is_samsira_lab_test: true,
//     // appointmentStatus: 'Completed',
//     isSimiraFetchData: false
//   })
//   console.log(users);
//   if (users.length !== 0) {
//     for(let i=0; i< users.length; i++) {
//       axios
//       .get(
//         simiraWalletUrl + "/getOrderStatusAPI/?token="+sasmiraLabToken + "&billId=" + users[i].billId,
//         {
//           headers: {
//             "Content-Type": "application/json",
//           },
//         }
//       )
//       .then(async (response) => {
//         const { status, data } = response;
//          console.log(data)
//         if(data.code === 200) {
//           let tempArr=[]
//           data.reportDetails.map((item)=>{
//            tempArr.push({testName: item['Test Name'], result: item.reportFormatAndValues})
//           })
//           console.log(tempArr);
//           let update = await Pathology.findOneAndUpdate(
//             { _id: users[i]._id },
//             { $set: { simiraFetchData: tempArr, isSimiraFetchData: true} },
//             { new: true }
//           )
//             tempArr = [];
//           };
//         })
//     }
//   }
// }
module.exports = router;