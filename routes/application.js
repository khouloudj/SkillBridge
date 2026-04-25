const express = require("express");
const appRouter = express.Router();

const Application = require("../models/application");
const Offer = require("../models/offer");
const User = require("../models/user");


// ADD APPLICATION (APPLY)
appRouter.post("/apply", async (req, res) => {
  try {
    const { user, offer } = req.body;

    if (!user || !offer) {
      return res.status(400).send({ msg: "User and offer are required" });
    }

    // check user
    const userExists = await User.findById(user);
    if (!userExists) {
      return res.status(404).send({ msg: "User not found" });
    }

    // check offer
    const offerExists = await Offer.findById(offer);
    if (!offerExists) {
      return res.status(404).send({ msg: "Offer not found" });
    }

    const newApp = new Application({ user, offer });
    const result = await newApp.save();

    // increase application count
    await Offer.findByIdAndUpdate(offer, {
      $inc: { applicationsCount: 1 }
    });

    res.status(201).send({
      application: result,
      msg: "Application created successfully"
    });

  } catch (error) {
    console.log(error);

    if (error.code === 11000) {
      return res.status(400).send({
        msg: "User already applied to this offer"
      });
    }

    res.status(500).send({ msg: "Error creating application" });
  }
});

// GET ALL APPLICATIONS
appRouter.get("/", async (req, res) => {
  try {
    const apps = await Application.find()
      .populate("user")
      .populate("offer");

    res.send({
      applications: apps,
      msg: "All applications"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching applications" });
  }
});

// GET ONE APPLICATION
appRouter.get("/:id", async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate("user")
      .populate("offer");

    if (!app) {
      return res.status(404).send({ msg: "Application not found" });
    }

    res.send({
      application: app,
      msg: "One application"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching application" });
  }
});


// STEP 1(QCM)
appRouter.put("/qcm/:id", async (req, res) => {
  try {
    const { score } = req.body;

    const app = await Application.findByIdAndUpdate(
      req.params.id,
      {
        $set: { "scores.qcm": score, status: "step1" },
        $push: {
          history: { step: "qcm", score }
        }
      },
      { new: true }
    );

    res.send({
      application: app,
      msg: "QCM updated"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error updating QCM" });
  }
});


// STEP 2 (PROJECT:app)
appRouter.put("/project/:id", async (req, res) => {
  try {
    const { score, githubLink } = req.body;

    const app = await Application.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          "scores.project": score,
          githubLink,
          status: "step2"
        },
        $push: {
          history: { step: "project", score }
        }
      },
      { new: true }
    );

    res.send({
      application: app,
      msg: "Project updated"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error updating project" });
  }
});


// STEP 3 (INTERVIEW + FINAL SCORE )
appRouter.put("/interview/:id", async (req, res) => {
  try {
    const { score, meetLink } = req.body;

    let app = await Application.findById(req.params.id);

    if (!app) {
      return res.status(404).send({ msg: "Application not found" });
    }

    const finalScore = Math.round(
      (app.scores.qcm + app.scores.project + score) / 3
    );

    app.scores.interview = score;
    app.scores.finalScore = finalScore;
    app.meetLink = meetLink;
    app.status = "step3";

    app.history.push({
      step: "interview",
      score
    });

    await app.save();

    res.send({
      application: app,
      msg: "Interview updated + final score calculated"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error updating interview" });
  }
});


// ACCEPT
appRouter.put("/accept/:id", async (req, res) => {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status: "accepted" },
      { new: true }
    );

    res.send({
      application: app,
      msg: "Application accepted"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error accepting application" });
  }
});


// REJECT
appRouter.put("/reject/:id", async (req, res) => {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    );

    res.send({
      application: app,
      msg: "Application rejected"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error rejecting application" });
  }
});

// USER APPLICATIONS
appRouter.get("/user/:userId", async (req, res) => {
  try {
    const apps = await Application.find({ user: req.params.userId })
      .populate("offer");

    res.send({
      applications: apps,
      msg: "User applications history"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching user applications" });
  }
});

// OFFER APPLICATIONS
appRouter.get("/offer/:offerId", async (req, res) => {
  try {
    const apps = await Application.find({ offer: req.params.offerId })
      .populate("user");

    res.send({
      applications: apps,
      msg: "Offer applications"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching offer applications" });
  }
});


module.exports = appRouter;