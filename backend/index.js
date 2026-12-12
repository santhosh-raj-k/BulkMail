require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 2108;

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("DB Connected..."))
  .catch((err) => console.log("DB Failed...", err.message));

// Reads documents from the "bulkmail" collection
const credential = mongoose.model("credential", {}, "bulkmail");

app.post("/sendmail", async (req, res) => {
  try {
    const { msg, emaillist } = req.body;

    if (!Array.isArray(emaillist) || emaillist.length === 0) {
      return res.send(false);
    }

    const creds = await credential.findOne().lean();
    if (!creds) {
      throw new Error("No credentials found in the bulkmail collection");
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: creds.user,
        pass: creds.pass,
      },
    });

    for (const to of emaillist) {
      await transporter.sendMail({
        from: creds.user,
        to,
        subject: "Bulk Mail App...!",
        text: msg,
      });
      console.log("Email sent to: " + to);
    }

    res.send(true);
  } catch (error) {
    console.log("Send failed:", error.message);
    res.send(false);
  }
});

app.listen(PORT, () => {
  console.log("server Started...!");
});
