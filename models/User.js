const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  role: {
    type: String,
    default: "user",
    enum: ["user"]
  },

  profile: {
    bio: { type: String },
    education: {
      level: { type: String },
      field: { type: String },
      isStudent: { type: Boolean }
    },
    skills: { type: [String] },
    experience: [
      {
        title: { type: String },
        company: { type: String },
        duration: { type: String },
        description: { type: String }
      }
    ],
    projects: [
      {
        name: { type: String },
        description: { type: String },
        githubLink: { type: String }
      }
    ],
    certificates: [
      {
        title: { type: String },
        organization: { type: String },
        date: { type: Date }
      }
    ],
    cv: { type: String },
    motivationLetter: { type: String }
  }

}, { timestamps: true });

module.exports = mongoose.models.User || mongoose.model("User", userSchema);