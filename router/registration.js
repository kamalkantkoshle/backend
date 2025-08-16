const express = require("express");
const router = express.Router();
const mysql2 = require("../mysql2");
const multer = require("multer");
const path = require("path");

// Multer storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../upload/profile")); 
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage });

function generateUserId(name) {
  const prefix = name.substring(0, 3).toUpperCase();
  const random = Math.floor(1000000 + Math.random() * 9000000);
  return `${prefix}${random}`;
}

router.post("/register", upload.single("image"), async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      mobile_no,
      email,
      aadhar_no,
      pan_no,
      password,
      address,
      occupation,
      dob,
      gender,
    } = req.body;


    // const imagePath = req.file? `${req.protocol}://${req.get("host")}/upload/profile/${req.file.filename}`: null;
    const imagePath = req.file ? `/upload/profile/${req.file.filename}` : null;
    const userId = generateUserId(firstName);

    const sql = `INSERT INTO satname_registration 
      (user_id, first_name, last_name, mobile_no, email, aadhar_no, pan_no, password, address, occupasion, DoB, gender, image, role) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const [result] = await mysql2.query(sql, [
      userId,
      firstName,
      lastName,
      mobile_no,
      email,
      aadhar_no,
      pan_no,
      password,
      address,
      occupation,
      dob,
      gender,
      imagePath,
      2, // default role
    ]);

    res.status(201).json({ message: "User registered successfully", userId });
  } catch (err) {
    console.error("Error inserting user:", err);
    res.status(500).json({ message: "Registration failed", error: err });
  }
});

// Get all registered member details
router.get("/", async (req, res) => {
  try {
    const [results] = await mysql2.query("SELECT * FROM satname_registration");
    res.status(200).json(results);
  } catch (err) {
    res.status(500).json({ message: "Fetch failed", error: err });
  }
});

//  Get total trust account balance
router.get("/trust-balance", async (req, res) => {
  try {
    const [result] = await mysql2.query(
      "SELECT SUM(amount) AS totalAmount FROM trust_payments"
    );
    res.status(200).json({ totalAmount: result[0].totalAmount || 0 });
  } catch (err) {
    console.error("Balance fetch failed", err);
    res.status(500).json({ message: "Balance fetch failed", error: err });
  }
});

// Get all registered member details
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const [results] = await mysql2.query(
      "SELECT * FROM satname_registration WHERE user_id = ?",
      [userId]
    );
    if (results.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(results[0]);
  } catch (err) {
    res.status(500).json({ message: "Fetch failed", error: err });
  }
});

//  Get total trust account balance
router.get("/payments/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const [payments] = await mysql2.query(
      "SELECT * FROM trust_payments WHERE empId = ?",
      [userId]
    );
    res.status(200).json(payments);
  } catch (err) {
    res.status(500).json({ message: "Fetch payments failed", error: err });
  }
});

module.exports = router;
