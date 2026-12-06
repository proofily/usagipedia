import express from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATABASE_PATH = path.join(__dirname, "enemies.json");

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "enemy-database-api" });
});

app.get("/enemies", async (_req, res) => {
  try {
    const raw = await fs.readFile(DATABASE_PATH, "utf8");
    const database = JSON.parse(raw);

    if (!Array.isArray(database.enemies)) {
      return res.status(500).json({ error: 'Database must contain an "enemies" array.' });
    }

    res.set("Cache-Control", "no-store");
    res.json(database);
  } catch (error) {
    console.error("Could not read enemies.json:", error);
    res.status(500).json({ error: "Could not load the enemy database." });
  }
});

app.get("/enemies/:name", async (req, res) => {
  try {
    const raw = await fs.readFile(DATABASE_PATH, "utf8");
    const database = JSON.parse(raw);
    const enemy = database.enemies.find(
      item => item.name?.toLowerCase() === req.params.name.toLowerCase()
    );

    if (!enemy) return res.status(404).json({ error: "Enemy not found." });
    res.set("Cache-Control", "no-store");
    res.json(enemy);
  } catch (error) {
    console.error("Could not read enemies.json:", error);
    res.status(500).json({ error: "Could not load the enemy database." });
  }
});

app.get("/random", async (_req, res) => {
  try {
    const raw = await fs.readFile(DATABASE_PATH, "utf8");
    const database = JSON.parse(raw);

    if (!Array.isArray(database.enemies) || database.enemies.length === 0) {
      return res.status(404).json({ error: "There are no enemies in the database." });
    }

    const enemy = database.enemies[Math.floor(Math.random() * database.enemies.length)];
    res.set("Cache-Control", "no-store");
    res.json(enemy);
  } catch (error) {
    console.error("Could not read enemies.json:", error);
    res.status(500).json({ error: "Could not load the enemy database." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Enemy database API listening on port ${PORT}`);
});
