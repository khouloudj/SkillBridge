const express = require("express");
const offerRouter = express.Router();
const Offer = require("../models/offer");


// ADD OFFER
offerRouter.post("/add", async (req, res) => {
  try {
    const newOffer = new Offer(req.body);
    const result = await newOffer.save();

    res.status(201).send({
      offer: result,
      msg: "Offer created successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error creating offer" });
  }
});


// GET ALL OFFERS (with company info)
offerRouter.get("/", async (req, res) => {
  try {
    const offers = await Offer.find().populate("company");

    res.send({
      offers,
      msg: "All offers"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching offers" });
  }
});


// GET OFFER BY ID
offerRouter.get("/:id", async (req, res) => {
  try {
    const offer = await Offer.findById(req.params.id).populate("company");

    if (!offer) {
      return res.status(404).send({ msg: "Offer not found" });
    }

    res.send({
      offer,
      msg: "One offer"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching offer" });
  }
});


// UPDATE OFFER
offerRouter.put("/:id", async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    if (!offer) {
      return res.status(404).send({ msg: "Offer not found" });
    }

    res.send({
      offer,
      msg: "Offer updated successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error updating offer" });
  }
});


// DELETE OFFER
offerRouter.delete("/:id", async (req, res) => {
  try {
    const offer = await Offer.findByIdAndDelete(req.params.id);

    if (!offer) {
      return res.status(404).send({ msg: "Offer not found" });
    }

    res.send({ msg: "Offer deleted successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error deleting offer" });
  }
});


// GET OFFERS BY COMPANY
offerRouter.get("/company/:companyId", async (req, res) => {
  try {
    const offers = await Offer.find({ company: req.params.companyId });

    res.send({
      offers,
      msg: "Company offers"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error fetching company offers" });
  }
});


// CLOSE OFFER (company or admin)
offerRouter.put("/close/:id", async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      { status: "closed" },
      { new: true }
    );

    res.send({
      offer,
      msg: "Offer closed successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error closing offer" });
  }
});


// OPEN OFFER
offerRouter.put("/open/:id", async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      { status: "open" },
      { new: true }
    );

    res.send({
      offer,
      msg: "Offer opened successfully"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error opening offer" });
  }
});


// INCREASE APPLICATION COUNT
offerRouter.put("/apply/:id", async (req, res) => {
  try {
    const offer = await Offer.findByIdAndUpdate(
      req.params.id,
      { $inc: { applicationsCount: 1 } },
      { new: true }
    );

    res.send({
      offer,
      msg: "Application registered"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error updating applications count" });
  }
});


// FILTER OFFERS (search)
offerRouter.get("/search/filter", async (req, res) => {
  try {
    const { domain, type, location } = req.query;

    let filter = {};

    if (domain) filter.domain = domain;
    if (type) filter.type = type;
    if (location) filter.location = location;

    const offers = await Offer.find(filter).populate("company");

    res.send({
      offers,
      msg: "Filtered offers"
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Error filtering offers" });
  }
});


module.exports = offerRouter;