const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const qcmSchema = new Schema({
    offer: {
      type: Schema.Types.ObjectId,
      ref: "Offer"
    },
  
    questions: [
      {
        question: String,
        options: [String],
        correctAnswer: Number
      }
    ]
  });
  
  module.exports = mongoose.model("QCM", qcmSchema);