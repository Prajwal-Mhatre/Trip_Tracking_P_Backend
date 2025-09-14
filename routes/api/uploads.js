const express = require("express");
const auth = require("../../middleware/auth");
const router = express.Router();
const path = require("path");
const axios = require("axios");
const multer = require("multer");
const FormData = require("form-data");
const config = require("config");
const cdnUrl = config.get("cdnUrl");

// @route   POST api/uploads/files
// @desc    Upload files to CDN
// @access  Private
router.post("/files", auth, multer().any(), async (req, res) => {
  const { files } = req;

  const formFile = new FormData();
  for (let i = 0; i < files.length; i++) {
    formFile.append(files[i].fieldname, files[i].buffer, {
      filename: files[i].originalname,
    });
  }

  const formHeaders = formFile.getHeaders();

  axios
    .post(cdnUrl + "/uploads/save", formFile, {
      headers: {
        ...formHeaders,
      },
    })
    .then((cdnRes) => {
      res.status(200).json(cdnRes.data);
    })
    .catch((cdnError) => {
      console.log("CDN error =====>>>>> ", cdnError);
      res.status(500).json({
        errors: [{ msg: "Server Error. Error in saving file." }],
      });
    });
});

/* Move Delete Files api call utility */
async function MoveDeleteFiles({
  moveFiles = [],
  deleteFiles = [],
  destDir,
  dirs_to_delete = [],
}) {
  const files_to_move = moveFiles.map(
    (item) => ((item.moveTo = destDir + "/" + item.fileName), item)
  );
  const files_to_delete = deleteFiles
    .filter((item) => item.fileName)
    .map(
      (item) => (
        (item.filePath = item.fileName ? destDir + "/" + item.fileName : null),
        item
      )
    );
  try {
    const moveFileResp = await axios.post(
      cdnUrl + "/uploads/move-delete",
      { files_to_move, files_to_delete, dirs_to_delete },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    if (!(moveFileResp && moveFileResp.data && moveFileResp.data.success))
      return new Error("Error in move-delete files.");
    return moveFileResp;
  } catch (error) {
    console.log("/Move-Delete-Files error", error);
    return error;
  }
}

/* Upload to CDN api call utility */
const UploadToCDN = async (files) => {
  const formFile = new FormData();
  for (let i = 0; i < files.length; i++) {
    formFile.append(files[i].fieldname, files[i].buffer, {
      filename: files[i].originalname,
    });
  }

  const formHeaders = formFile.getHeaders();
  const cdnRes = await axios.post(cdnUrl + "/uploads/save", formFile, {
    headers: {
      ...formHeaders,
    },
  });
  return cdnRes.status === 200 ? cdnRes.data : false;
};

// Added by Suresh
/* Upload to CDN api call utility for single file*/
const UploadToCDNS = async (headers, file) => {
  const formFile = new FormData();

  formFile.append(file.fieldname, file.buffer, { filename: file.originalname });
  headers["Content-Type"] = "multipart/form-data";
  const formHeaders = formFile.getHeaders();
  const cdnRes = await axios.post(cdnUrl + "/uploads/save", formFile, {
    headers: {
      ...formHeaders,
    },
  });
  return cdnRes.status === 200 ? cdnRes.data : false;
};

module.exports = { router, MoveDeleteFiles, UploadToCDN, UploadToCDNS };
