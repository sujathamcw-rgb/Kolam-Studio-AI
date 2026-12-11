import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  listPatterns,
  savePattern,
  saveAttempt,
  listAttempts,
} from "./db.mjs";
import { generateKolamPattern, coachKolamDrawing } from "./ai.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: "sqlite", runtime: "node" });
});

app.get("/api/patterns", (_req, res) => {
  res.json({ patterns: listPatterns() });
});

app.post("/api/patterns/generate", async (req, res) => {
  const schema = z.object({
    theme: z.string().min(2, "Theme must be at least 2 characters."),
    gridSize: z.number().int().min(3).max(7).default(5),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
  }

  try {
    const result = await generateKolamPattern(
      parsed.data.theme,
      parsed.data.gridSize
    );
    savePattern(result.pattern);
    res.json(result);
  } catch (err) {
    console.error("Generate error:", err);
    res.status(500).json({ error: "Failed to generate Kolam pattern." });
  }
});

app.post("/api/coach", async (req, res) => {
  const schema = z.object({
    imageDataUrl: z.string().min(30),
    patternId: z.string().min(1),
    patternTitle: z.string().min(1),
    gridSize: z.number().int().min(3).max(7),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? "Invalid payload" });
  }

  try {
    const result = await coachKolamDrawing(
      parsed.data.imageDataUrl,
      parsed.data.patternTitle,
      parsed.data.gridSize
    );
    saveAttempt({
      patternId: parsed.data.patternId,
      patternTitle: parsed.data.patternTitle,
      feedback: result.feedback,
      source: result.source,
    });
    res.json(result);
  } catch (err) {
    console.error("Coach error:", err);
    res.status(500).json({ error: "Failed to analyze drawing." });
  }
});

app.get("/api/attempts", (_req, res) => {
  res.json({ attempts: listAttempts(10) });
});

// Serve kolam-prototype.html at /prototype (and at / when frontend/dist is not built)
const prototypeHtml = path.resolve(__dirname, "../kolam-prototype.html");
const frontendPublic = path.resolve(__dirname, "../frontend/public");
if (fs.existsSync(frontendPublic)) {
  app.use(express.static(frontendPublic));
}
app.get("/prototype", (_req, res) => {
  res.sendFile(prototypeHtml);
});

// Serve built React app in production (after `npm run build`), otherwise fallback to kolam-prototype.html
const frontendDist = path.resolve(__dirname, "../frontend/dist");
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("/{*splat}", (_req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
} else if (fs.existsSync(prototypeHtml)) {
  app.get("/", (_req, res) => {
    res.sendFile(prototypeHtml);
  });
}

app.listen(PORT, () => {
  console.log(`Kolam Node.js + SQLite server listening on http://localhost:${PORT}`);
});
