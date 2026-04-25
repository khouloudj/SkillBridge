const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const offerSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },

  description: {
    type: String,
    required: true
  },

  domain: {
    type: String,
    required: true
  },

  type: {
    type: String,
    enum: ["full-time", "part-time", "internship", "freelance"],
    default: "full-time"
  },

  location: {
    type: String
  },

  salary: {
    min: Number,
    max: Number
  },

  skills: [String],

  company: {
    type: Schema.Types.ObjectId,
    ref: "Company",
    required: true
  },

  status: {
    type: String,
    enum: ["open", "closed"],
    default: "open"
  },

  steps: {
    qcmRequiredScore: {
      type: Number,
      default: 80
    },

    projectDuration: String,
    hasInterview: {
      type: Boolean,
      default: true
    }
  },

  applicationsCount: {
    type: Number,
    default: 0
  }

}, { timestamps: true });

module.exports = mongoose.model("Offer", offerSchema);