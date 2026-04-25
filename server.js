require('dotenv').config(); // ✅ DOIT être en toute première ligne

const express = require("express");
const cors = require("cors");
const connectDB = require('./config/db_connect');

const app = express();

// connect to DB
connectDB();

// middlewares
app.use(express.json());
app.use(cors());

// routes
app.use("/user", require("./routes/user"));
app.use("/company", require("./routes/company"));
app.use("/admin", require("./routes/admin"));
app.use("/offer", require("./routes/offer"));
app.use("/application", require("./routes/application"));
app.use("/qcm", require("./routes/qcm"));
app.use("/submission", require("./routes/submission"));

// server
const PORT = process.env.PORT || 5000;
app.listen(PORT, (err) =>
  err ? console.log(err) : console.log(`Server is running on port ${PORT}`)
);