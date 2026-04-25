const express = require("express");
const qcmRouter = express.Router();

const QCM = require("../models/qcm");
const Offer = require("../models/offer");


// ADD QCM 
qcmRouter.post("/add", async (req, res) => {
  try {
    const { offer, questions } = req.body;

    const offerExists = await Offer.findById(offer);

    if (!offerExists) {
      return res.status(404).send({ msg: "Offer not found" });
    }

    const newQCM = new QCM({
      offer,
      questions
    });

    const result = await newQCM.save();

    res.status(201).send({
      qcm: result,
      msg: "QCM created successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error creating QCM" });
  }
});


// GET ALL QCMs
qcmRouter.get("/", async (req, res) => {
  try {
    const qcms = await QCM.find().populate("offer");

    res.send({
      qcms,
      msg: "All QCMs"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching QCMs" });
  }
});


// GET QCM BY ID
qcmRouter.get("/:id", async (req, res) => {
  try {
    const qcm = await QCM.findById(req.params.id).populate("offer");

    if (!qcm) {
      return res.status(404).send({ msg: "QCM not found" });
    }

    res.send({
      qcm,
      msg: "One QCM"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching QCM" });
  }
});


// GET QCM BY OFFER (for test step1)
qcmRouter.get("/offer/:offerId", async (req, res) => {
  try {
    const qcm = await QCM.findOne({ offer: req.params.offerId });

    if (!qcm) {
      return res.status(404).send({ msg: "No QCM for this offer" });
    }

    res.send({
      qcm,
      msg: "QCM for offer"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching QCM" });
  }
});


// UPDATE QCM (add/edit questions)
qcmRouter.put("/:id", async (req, res) => {
  try {
    const qcm = await QCM.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    if (!qcm) {
      return res.status(404).send({ msg: "QCM not found" });
    }

    res.send({
      qcm,
      msg: "QCM updated successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error updating QCM" });
  }
});


// ADD QUESTION TO QCM
qcmRouter.put("/question/add/:id", async (req, res) => {
  try {
    const qcm = await QCM.findByIdAndUpdate(
      req.params.id,
      {
        $push: { questions: req.body }
      },
      { new: true }
    );

    res.send({
      qcm,
      msg: "Question added successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error adding question" });
  }
});


// DELETE QUESTION FROM QCM
qcmRouter.put("/question/delete/:id", async (req, res) => {
  try {
    const { questionIndex } = req.body;

    const qcm = await QCM.findById(req.params.id);

    if (!qcm) {
      return res.status(404).send({ msg: "QCM not found" });
    }

    qcm.questions.splice(questionIndex, 1);

    await qcm.save();

    res.send({
      qcm,
      msg: "Question deleted successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error deleting question" });
  }
});


// DELETE QCM
qcmRouter.delete("/:id", async (req, res) => {
  try {
    await QCM.findByIdAndDelete(req.params.id);

    res.send({ msg: "QCM deleted successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error deleting QCM" });
  }
});


module.exports = qcmRouter;