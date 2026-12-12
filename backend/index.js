require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 2108;
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const SENDER_EMAIL = process.env.SENDER_EMAIL;
const SENDER_NAME = process.env.SENDER_NAME || "Bulk Mail";

// Sends one email through Brevo's HTTPS API
async function sendOne(to, text) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": BREVO_API_KEY,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { email: SENDER_EMAIL, name: SENDER_NAME },
      to: [{ email: to }],
      subject: "Bulk Mail App...!",
      textContent: text,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Brevo ${response.status}: ${errText}`);
  }
}

app.post("/sendmail", async (req, res) => {
  try {
    const { msg, emaillist } = req.body;

    if (!Array.isArray(emaillist) || emaillist.length === 0) {
      return res.send(false);
    }
    if (!BREVO_API_KEY || !SENDER_EMAIL) {
      throw new Error("BREVO_API_KEY or SENDER_EMAIL is not set");
    }

    for (const to of emaillist) {
      await sendOne(to, msg);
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