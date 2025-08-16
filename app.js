const express = require("express");
const path = require("path");
const cors = require("cors");
const Joi = require("joi");
const config = require("config");
const bodyParser = require("body-parser");
const morgan = require("morgan");
const logger = require("./middleware/logger");
const crypto = require("crypto");
const axios = require("axios");
require("dotenv").config(); 

// Routes
const login = require("./router/login");
const registration = require("./router/registration");
const userdashboard = require("./router/userdashboard");
const payment = require("./router/payment");


// ENV variables (keep in .env file)
const MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID;
const SALT_KEY = process.env.PHONEPE_SALT_KEY;
const SALT_INDEX = process.env.PHONEPE_SALT_INDEX || "1";
const PHONEPE_BASE_URL =
  process.env.PHONEPE_BASE_URL ||
  "https://api-preprod.phonepe.com/apis/pg-sandbox";

const app = express();
app.use(morgan("dev"));
app.use(express.json());
app.use(cors());
app.use(bodyParser.json());

if (!config.get("jwtPrivateKey")) {
  process.exit(1);
}

app.use(logger);
app.use(function (req, res, next) {
  console.log("Authentication");
  next();
});

app.use(
  "/upload/profile",
  express.static(path.join(__dirname, "upload/profile"))
);

app.use("/api/login", login);
app.use("/api/registration", registration);
app.use("/api/userdashboard", userdashboard);
app.use("/api/payment", payment);


//  START SERVER
const port = 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
