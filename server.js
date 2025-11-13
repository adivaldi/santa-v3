import express from "express";
import fs from "fs/promises";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function loadData() {
  try {
    const text = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(text);
  } catch (err) {
    return { draws: {}, assigned: [] };
  }
}

async function saveData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

app.get("/api/state", async (req, res) => {
  const data = await loadData();
  res.json(data);
});

app.post("/api/draw", async (req, res) => {
  const { name, drawn } = req.body;
  if (!name || !drawn) {
    return res.status(400).json({ error: "Brak wymaganych danych." });
  }
  const data = await loadData();
  if (data.draws[name]) {
    return res.status(400).json({ error: "Ta osoba już losowała." });
  }
  data.draws[name] = drawn;
  data.assigned.push(drawn);
  await saveData(data);
  res.json({ success: true, draws: data.draws });
});

app.post("/api/reset", async (req, res) => {
  const fresh = { draws: {}, assigned: [] };
  await saveData(fresh);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`🎄 Serwer działa na porcie ${PORT}`);
});