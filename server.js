const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

// database
const db = new sqlite3.Database("chat.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      text TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// get messages
app.get("/messages", (req, res) => {
  db.all(
    "SELECT name, text, created_at FROM messages ORDER BY id DESC LIMIT 50",
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows.reverse());
    }
  );
});

// post message
app.post("/messages", (req, res) => {
  const { name, text } = req.body;

  if (!name || !text) {
    return res.status(400).json({ error: "Missing name or text" });
  }

  if (name.length > 30 || text.length > 500) {
    return res.status(400).json({ error: "Message too long" });
  }

  db.run(
    "INSERT INTO messages (name, text) VALUES (?, ?)",
    [name.trim(), text.trim()],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true });
    }
  );
});

// start server
app.listen(PORT, () => {
  console.log(`Chat backend running on port ${PORT}`);
});