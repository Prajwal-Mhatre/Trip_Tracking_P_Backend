const mongoose = require('mongoose');
const express = require('express')
const config = require('config');
const connectDB = require("./config/db");

const app = express();




const adminUser = require("./routes/api/adminUser");
const project = require('./routes/api/project');
const vendor = require('./routes/api/vendor');
const vehicle  = require('./routes/api/vehicle')
const material = require('./routes/api/material');
const fuel = require('./routes/api/fuel');
const employee = require('./routes/api/employee');
const trip = require('./routes/api/trip')

app.use(function (req, res, next) {
    const corsWhitelist = [
      "http://159.89.160.230:3000",
      "http://159.89.160.230:5000",
      "http://159.89.160.230:7000",
      "http://143.110.186.161:3000",
      "http://143.110.186.161:5000",
      "http://143.110.186.161:6000",
      "http://143.110.186.161:7000",
      "https://159.89.160.230:3000",
      "https://159.89.160.230:5000",
      "https://159.89.160.230:7000",
      "https://healthnovoindia.in/node/",
      "https://healthnovoindia.in/secureadmin/",
      "https://healthnovoindia.in/cdnurl/",

     
   
      "http://localhost:3000",
      "http://localhost:3006",
      "http://localhost:3001",
      "http://localhost:3002",
      "http://localhost:5000",
      "http://localhost:7000",
      "http://localhost:8000",
      "http://localhost:3030",
      "http://192.168.0.5:3000",
      "http://192.168.0.5:5000",
      "http://192.168.0.5:7000",
  
      "http://165.232.187.208:3000",
      "http://165.232.187.208:3001",
  
      "http://143.244.140.157:3000",
      "http://143.244.140.157:3002",
      "http://143.244.140.157:3001",
      "http://143.244.140.157:3003",
  
      "http://143.110.185.63:3000",
      "http://143.110.185.63:3002",
      "http://143.110.185.63:3001",
      "http://143.110.185.63:3003",
  
      "http://firstmileclinic.com/fmc/",
      "https://firstmileclinic.com/fmc/",
      "http://firstmileclinic.com:3002",
  
      "http://firstmileclinic.com/secureadmin/",
      "https://firstmileclinic.com/secureadmin/",
      "http://firstmileclinic.com:3003",
  
      "http://firstmileclinic.com/filestore/",
      "https://firstmileclinic.com/filestore/",
      "http://firstmileclinic.com:7000",

      "http://213.210.21.225:5000",
      "http://213.210.21.225:7000",
      "http://91.108.104.52:3030",
      "http://admin.satputecompany.com",
      "https://admin.satputecompany.com",
      "http://api.satputecompany.com/node/",
      "http://api.satputecompany.com/cdn/",
      "https://api.satputecompany.com/node/",
      "https://api.satputecompany.com/cdn/",

    ];
    if (corsWhitelist.indexOf(req.headers.origin) !== -1) {
      res.header("Access-Control-Allow-Origin", req.headers.origin);
      res.header("Access-Control-Allow-Methods", "*");
      res.header(
        "Access-Control-Allow-Headers",
        "Origin, X-Requested-With, Content-Type, Accept, x-auth-token"
      );
    }
    next();
  });
  
  app.use(express.json({limit: '50mb'}));
  app.use(express.urlencoded({limit: '50mb', extended: false}));

  app.use("/node/api/adminUser", adminUser);
  app.use("/node/api/project", project);
  app.use("/node/api/vendor", vendor);
  app.use("/node/api/vehicle", vehicle);
  app.use("/node/api/material", material);
  app.use("/node/api/fuel", fuel);
  app.use("/node/api/employee", employee);
  app.use("/node/api/trip", trip);
// DB connection

connectDB();


const port = process.env.PORT || config.get("port");
app.listen(port, function () {
  console.log(`HTTP Server started on port ${port}...`);
});