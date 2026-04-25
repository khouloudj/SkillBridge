const express = require("express");
const submissionRouter = express.Router();

const Submission = require("../models/submission");
const QCM = require("../models/qcm");


// ADD SUBMISSION (user submits QCM answers)
submissionRouter.post("/submit", async (req, res) => {
  try {
    const { user, qcm, answers } = req.body;

    // get QCM to calculate score
    const qcmData = await QCM.findById(qcm);

    if (!qcmData) {
      return res.status(404).send({ msg: "QCM not found" });
    }

    let score = 0;

    // auto correction
    qcmData.questions.forEach((q, index) => {
      if (answers[index] === q.correctAnswer) {
        score++;
      }
    });

    const percentage = Math.round((score / qcmData.questions.length) * 100);

    const newSub = new Submission({
      user,
      qcm,
      answers,
      score: percentage
    });

    const result = await newSub.save();

    res.status(201).send({
      submission: result,
      msg: "Submission created successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error creating submission" });
  }
});


// GET ALL SUBMISSIONS
submissionRouter.get("/", async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate("user")
      .populate("qcm");

    res.send({
      submissions,
      msg: "All submissions"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching submissions" });
  }
});


// GET SUBMISSION BY ID
submissionRouter.get("/:id", async (req, res) => {
  try {
    const sub = await Submission.findById(req.params.id)
      .populate("user")
      .populate("qcm");

    if (!sub) {
      return res.status(404).send({ msg: "Submission not found" });
    }

    res.send({
      submission: sub,
      msg: "One submission"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching submission" });
  }
});


// GET USER SUBMISSIONS (history)
submissionRouter.get("/user/:userId", async (req, res) => {
  try {
    const subs = await Submission.find({ user: req.params.userId })
      .populate("qcm");

    res.send({
      submissions: subs,
      msg: "User QCM history"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching user submissions" });
  }
});


// UPDATE SUBMISSION
submissionRouter.put("/:id", async (req, res) => {
  try {
    const sub = await Submission.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    res.send({
      submission: sub,
      msg: "Submission updated"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error updating submission" });
  }
});


// DELETE SUBMISSION
submissionRouter.delete("/:id", async (req, res) => {
  try {
    await Submission.findByIdAndDelete(req.params.id);

    res.send({ msg: "Submission deleted" });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error deleting submission" });
  }
});


module.exports = submissionRouter;