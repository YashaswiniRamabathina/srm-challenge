const express = require("express");
const cors = require("cors");
const path = require("path");
const { processEdges } = require("./src/processor");

const app = express();
const PORT = process.env.PORT || 3000;

const identity = {
  user_id: process.env.USER_ID || "vinaykoushik_01012000",
  email_id: process.env.EMAIL_ID || "your.college.email@example.edu",
  college_roll_number: process.env.COLLEGE_ROLL_NUMBER || "YOUR_ROLL_NUMBER"
};

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/bfhl", (req, res) => {
  try {
    const { data } = req.body || {};
    const payload = processEdges(data, identity);
    res.status(200).json(payload);
  } catch (error) {
    res.status(500).json({
      error: "Internal server error"
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on port ${PORT}`);
});
