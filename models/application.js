const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const applicationSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  offer: {
    type: Schema.Types.ObjectId,
    ref: "Offer",
    required: true
  },

  status: {   
    type: String,
    enum: [
      "pending",     
      "step1",      
      "step2",     
      "step3",      
      "accepted",
      "rejected",
      "waiting"
    ],
    default: "pending"
  },

  scores: {
    qcm: { 
      type: Number, 
      default: 0,
      min: 0,
      max: 100
    },

    project: { 
      type: Number, 
      default: 0,
      min: 0,
      max: 100
    },

    interview: { 
      type: Number, 
      default: 0,
      min: 0,
      max: 100
    },

    finalScore: { 
      type: Number, 
      default: 0
    }
  },

  //  history 
  history: [
    {
      step: {
        type: String,
        enum: ["qcm", "project", "interview"]
      },
      score: Number,
      note: String, // optional feedback
      date: {
        type: Date,
        default: Date.now
      }
    }
  ],

  // step 2
  githubLink: {
    type: String
  },

  // step 3
  meetLink: {
    type: String
  }

}, { timestamps: true });


//  calcul finalScore automatiquement
applicationSchema.pre("save", function () {
  const { qcm, project, interview } = this.scores;

  if (qcm > 0 && project > 0 && interview > 0) {
    this.scores.finalScore = Math.round((qcm + project + interview) / 3);
  }
});


// user maynajemech ya3mal applay martin fi nafes offer
applicationSchema.index({ user: 1, offer: 1 }, { unique: true });


module.exports = mongoose.model("Application", applicationSchema);