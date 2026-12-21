const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "API Stages OK" });
});

app.get("/offers", (req, res) => {
  const offers = db
    .prepare("SELECT * FROM offers ORDER BY created_at DESC")
    .all();
  res.json(offers);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});