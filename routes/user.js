const express = require("express");
const User = require("../models/User");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {
  loginRules,
  registerRules,
  validation,
} = require("../middleware/validator");
const isAuth = require("../middleware/passport");

// register — reçoit fullname, email, password + tout le profil
router.post("/register", registerRules(), validation, async (req, res) => {
  const {
    fullname,
    email,
    password,
    bio,
    education,
    skills,
    experience,
    projects,
    certificates,
    cv,
    motivationLetter,
  } = req.body;

  try {
    const searchedUser = await User.findOne({ email });
    if (searchedUser) {
      return res.status(400).send({ msg: "Email already exists" });
    }

    const genSalt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, genSalt);

    const newUser = new User({
      fullname,
      email,
      password: hashedPassword,
      profile: {
        bio,
        education,
        skills,
        experience,
        projects,
        certificates,
        cv,
        motivationLetter,
      },
    });

    const savedUser = await newUser.save();

    const payload = {
      _id: savedUser._id,
      fullname: savedUser.fullname,
      role: savedUser.role,
    };

    const token = jwt.sign(payload, process.env.SecretOrKey, { expiresIn: "1h" });

    res.status(201).send({
      user: savedUser,
      msg: "User is saved",
      token: `Bearer ${token}`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ msg: "Error while registering user", error: error.message });
  }
});

// login
router.post("/login", loginRules(), validation, async (req, res) => {
  const { email, password } = req.body;
  try {
    const searchedUser = await User.findOne({ email });
    if (!searchedUser) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    const match = await bcrypt.compare(password, searchedUser.password);
    if (!match) {
      return res.status(400).send({ msg: "Bad credential" });
    }

    const payload = {
      _id: searchedUser._id,
      fullname: searchedUser.fullname,
      role: searchedUser.role,
    };

    const token = jwt.sign(payload, process.env.SecretOrKey, { expiresIn: "1h" });

    res.status(200).send({
      user: searchedUser,
      msg: "success",
      token: `Bearer ${token}`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({ msg: "Cannot get the user" });
  }
});

// current user
router.get("/current", isAuth(), (req, res) => {
  res.status(200).send({ user: req.user });
});

// mettre à jour le profil
router.put("/profile", isAuth(), async (req, res) => {
  const {
    bio,
    education,
    skills,
    experience,
    projects,
    certificates,
    cv,
    motivationLetter,
  } = req.body;

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          "profile.bio": bio,
          "profile.education": education,
          "profile.skills": skills,
          "profile.experience": experience,
          "profile.projects": projects,
          "profile.certificates": certificates,
          "profile.cv": cv,
          "profile.motivationLetter": motivationLetter,
        },
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).send({ msg: "User not found" });
    }

    res.status(200).send({ user: updatedUser, msg: "Profile updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ msg: "Error while updating profile", error: error.message });
  }
});

module.exports = router;