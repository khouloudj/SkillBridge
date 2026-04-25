const express = require("express");
const Admin = require("../models/Admin");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {
  loginRules,
  registerAdminRules,
  validation,
} = require("../middleware/validator");
const isAuth = require("../middleware/passport");

// register admin
router.post("/register", registerAdminRules(), validation, async (req, res) => {
  const { fullname, email, password } = req.body;
  try {
    const searchedAdmin = await Admin.findOne({ email });
    if (searchedAdmin) {
      return res.status(400).send({ msg: "Email already exists" });
    }

    const genSalt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, genSalt);

    const newAdmin = new Admin({
      fullname,
      email,
      password: hashedPassword,
    });

    const savedAdmin = await newAdmin.save();

    const payload = {
      _id: savedAdmin._id,
      name: savedAdmin.fullname, 
      role: savedAdmin.role,
    };

    const token = jwt.sign(payload, process.env.SecretOrKey, {
      expiresIn: "1h", 
    });

    res.status(201).send({ 
      admin: savedAdmin,
      msg: "Admin is saved",
      token: `Bearer ${token}`, 
    });
  } catch (error) {
    console.error(error); 
    res.status(500).send({ msg: "Error while registering admin" }); 
  }
});

// login admin
router.post("/login", loginRules(), validation, async (req, res) => {
  const { email, password } = req.body;
  try {
    const searchedAdmin = await Admin.findOne({ email });
    if (!searchedAdmin) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    const match = await bcrypt.compare(password, searchedAdmin.password);
    if (!match) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    const payload = {
      _id: searchedAdmin._id,
      name: searchedAdmin.fullname, 
      role: searchedAdmin.role,
    };

    const token = jwt.sign(payload, process.env.SecretOrKey, {
      expiresIn: "1h", 
    });

    res.status(200).send({
      admin: searchedAdmin,
      msg: "success",
      token: `Bearer ${token}`, 
    });
  } catch (error) {
    console.error(error); 
    res.status(500).send({ msg: "Cannot get the admin" });
  }
});

// get current admin
router.get("/current", isAuth(), (req, res) => {
  res.status(200).send({ user: req.user });
});

module.exports = router;