const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const submissionSchema = new Schema({
    user: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
  
    qcm: {
      type: Schema.Types.ObjectId,
      ref: "QCM"
    },
  
    answers: [Number],
  
    score: Number
  }, { timestamps: true });
  
  module.exports = mongoose.model("Submission", submissionSchema);