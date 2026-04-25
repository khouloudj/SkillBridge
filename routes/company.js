const express = require("express");
const Company = require("../models/Company");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {
  loginRules,
  registerCompanyRules,
  validation,
} = require("../middleware/validator");
const isAuth = require("../middleware/passport");

// register company
router.post("/register", registerCompanyRules(), validation, async (req, res) => {
  const { name, email, password, address, phone, website, logo, description } = req.body;
  try {
    const searchedCompany = await Company.findOne({ email });
    if (searchedCompany) {
      return res.status(400).send({ msg: "Email already exists" });
    }

    const genSalt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, genSalt);

    const newCompany = new Company({
      name,
      email,
      password: hashedPassword,
      address,
      phone,
      website,
      logo,
      description,
    });

    const savedCompany = await newCompany.save();

    const payload = {
      _id: savedCompany._id,
      name: savedCompany.name,
      role: savedCompany.role,
    };

    const token = jwt.sign(payload, process.env.SecretOrKey, { expiresIn: 3600 });

    res.status(200).send({
      company: savedCompany,
      msg: "Company is saved",
      token: `bearer ${token}`,
    });
  } catch (error) {
    res.status(500).send({ msg: "Error while registering company", error });
    console.log(error);
  }
});

// login company
router.post("/login", loginRules(), validation, async (req, res) => {
  const { email, password } = req.body;
  try {
    const searchedCompany = await Company.findOne({ email });
    if (!searchedCompany) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    const match = await bcrypt.compare(password, searchedCompany.password);
    if (!match) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    const payload = {
      _id: searchedCompany._id,
      name: searchedCompany.name,
      role: searchedCompany.role,
    };

    const token = jwt.sign(payload, process.env.SecretOrKey, { expiresIn: 3600 });

    res.status(200).send({
      company: searchedCompany,
      msg: "success",
      token: `bearer ${token}`,
    });
  } catch (error) {
    res.status(500).send({ msg: "Cannot get the company" });
  }
});

// get current company
router.get("/current", isAuth(), (req, res) => {
  res.status(200).send({ user: req.user });
});

module.exports = router;