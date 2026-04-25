const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const companySchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true,
    minlength: 6
  },

  role: {
    type: String,
    default: "company",
    enum: ["company"]
  },

  address: {
    type: String,
    trim: true
  },

  phone: {
    type: String,
    trim: true
  },

  website: {
    type: String
  },

  logo: {
    type: String
  },

  description: {
    type: String
  }

}, { timestamps: true });

module.exports = mongoose.model("Company", companySchema);