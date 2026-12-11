import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "kolam.db");

export const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS patterns (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    difficulty TEXT NOT NULL DEFAULT 'Beginner',
    grid_size INTEGER NOT NULL,
    description TEXT NOT NULL,
    cultural_note TEXT NOT NULL,
    is_ai_generated INTEGER NOT NULL DEFAULT 0,
    steps_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS practice_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pattern_id TEXT NOT NULL,
    pattern_title TEXT NOT NULL,
    score INTEGER NOT NULL,
    encouragement TEXT NOT NULL,
    feedback_json TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const STARTER_PATTERNS = [
  {
    id: "lotus-3x3",
    title: "3×3 Mini Lotus",
    difficulty: "Beginner",
    grid_size: 3,
    description:
      "A gentle 9-dot Pulli Kolam forming a blooming four-petal lotus around the center dot.",
    cultural_note:
      "Often drawn at dawn on small doorsteps to welcome peace and clarity.",
    is_ai_generated: 0,
    steps: [
      {
        instruction:
          "Step 1: Draw a small diamond connecting the four outer middle dots around the center.",
        strokes: [
          [
            { x: 1, y: 0 },
            { x: 2, y: 1 },
            { x: 1, y: 2 },
            { x: 0, y: 1 },
            { x: 1, y: 0 },
          ],
        ],
      },
      {
        instruction:
          "Step 2: Loop smoothly around the top and bottom corner petals.",
        strokes: [
          [
            { x: 0, y: 0 },
            { x: 1, y: 0 },
            { x: 2, y: 0 },
          ],
          [
            { x: 0, y: 2 },
            { x: 1, y: 2 },
            { x: 2, y: 2 },
          ],
        ],
      },
      {
        instruction:
          "Step 3: Connect the left and right outer edges to frame the lotus.",
        strokes: [
          [
            { x: 0, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: 2 },
          ],
          [
            { x: 2, y: 0 },
            { x: 2, y: 1 },
            { x: 2, y: 2 },
          ],
        ],
      },
      {
        instruction:
          "Step 4: Add diagonal petal ribs from the corners toward the center dot.",
        strokes: [
          [
            { x: 0, y: 0 },
            { x: 0.65, y: 0.65 },
          ],
          [
            { x: 2, y: 0 },
            { x: 1.35, y: 0.65 },
          ],
          [
            { x: 0, y: 2 },
            { x: 0.65, y: 1.35 },
          ],
          [
            { x: 2, y: 2 },
            { x: 1.35, y: 1.35 },
          ],
        ],
      },
    ],
  },
  {
    id: "star-5x5",
    title: "5×5 Morning Star",
    difficulty: "Beginner",
    grid_size: 5,
    description:
      "Classic 25-dot symmetrical star with crisp diagonal rays and an inner square.",
    cultural_note:
      "Teaches 4-way radial symmetry—the foundation of larger festival Kolams.",
    is_ai_generated: 0,
    steps: [
      {
        instruction:
          "Step 1: Draw the outer 4-point star connecting the top, right, bottom, and left tips.",
        strokes: [
          [
            { x: 2, y: 0 },
            { x: 2.8, y: 1.2 },
            { x: 4, y: 2 },
            { x: 2.8, y: 2.8 },
            { x: 2, y: 4 },
            { x: 1.2, y: 2.8 },
            { x: 0, y: 2 },
            { x: 1.2, y: 1.2 },
            { x: 2, y: 0 },
          ],
        ],
      },
      {
        instruction:
          "Step 2: Draw the inner tilted square around the center dot (2,2).",
        strokes: [
          [
            { x: 2, y: 1 },
            { x: 3, y: 2 },
            { x: 2, y: 3 },
            { x: 1, y: 2 },
            { x: 2, y: 1 },
          ],
        ],
      },
      {
        instruction: "Step 3: Add the four corner accents framing the star.",
        strokes: [
          [
            { x: 0, y: 1 },
            { x: 0, y: 0 },
            { x: 1, y: 0 },
          ],
          [
            { x: 3, y: 0 },
            { x: 4, y: 0 },
            { x: 4, y: 1 },
          ],
          [
            { x: 4, y: 3 },
            { x: 4, y: 4 },
            { x: 3, y: 4 },
          ],
          [
            { x: 1, y: 4 },
            { x: 0, y: 4 },
            { x: 0, y: 3 },
          ],
        ],
      },
    ],
  },
  {
    id: "diya-5x5",
    title: "5×5 Sacred Diya (Lamp)",
    difficulty: "Beginner",
    grid_size: 5,
    description:
      "A traditional oil lamp with a glowing flame drawn on a 5×5 Pulli grid.",
    cultural_note:
      "Drawn during Kartigai Deepam and Diwali to symbolize warmth and wisdom.",
    is_ai_generated: 0,
    steps: [
      {
        instruction:
          "Step 1: Draw the wide base bowl of the lamp across the lower dots.",
        strokes: [
          [
            { x: 0, y: 2 },
            { x: 4, y: 2 },
            { x: 3, y: 3 },
            { x: 1, y: 3 },
            { x: 0, y: 2 },
          ],
        ],
      },
      {
        instruction: "Step 2: Add the pedestal stand at the bottom row.",
        strokes: [
          [
            { x: 1, y: 4 },
            { x: 2, y: 3 },
            { x: 3, y: 4 },
            { x: 1, y: 4 },
          ],
        ],
      },
      {
        instruction:
          "Step 3: Draw the teardrop flame rising to the top center dot.",
        strokes: [
          [
            { x: 2, y: 2 },
            { x: 1.5, y: 1.1 },
            { x: 2, y: 0 },
            { x: 2.5, y: 1.1 },
            { x: 2, y: 2 },
          ],
        ],
      },
      {
        instruction:
          "Step 4: Add two gentle light rays on either side of the flame.",
        strokes: [
          [
            { x: 1, y: 0.7 },
            { x: 0.4, y: 0.3 },
          ],
          [
            { x: 3, y: 0.7 },
            { x: 3.6, y: 0.3 },
          ],
        ],
      },
    ],
  },
  {
    id: "butterfly-5x5",
    title: "5×5 Garden Butterfly",
    difficulty: "Beginner",
    grid_size: 5,
    description:
      "Playful symmetrical wings and antennae on a 5×5 dot grid—great for beginners.",
    cultural_note:
      "Nature-inspired Kolams celebrate harmony between the home and garden.",
    is_ai_generated: 0,
    steps: [
      {
        instruction: "Step 1: Draw the central body along the middle column.",
        strokes: [
          [
            { x: 2, y: 1 },
            { x: 2, y: 3.5 },
          ],
        ],
      },
      {
        instruction: "Step 2: Draw the upper left and upper right wings.",
        strokes: [
          [
            { x: 2, y: 2 },
            { x: 0, y: 0.5 },
            { x: 0, y: 2 },
            { x: 2, y: 2 },
          ],
          [
            { x: 2, y: 2 },
            { x: 4, y: 0.5 },
            { x: 4, y: 2 },
            { x: 2, y: 2 },
          ],
        ],
      },
      {
        instruction:
          "Step 3: Draw the lower wings curving down to the bottom row.",
        strokes: [
          [
            { x: 2, y: 2 },
            { x: 0.5, y: 3.5 },
            { x: 1.5, y: 4 },
            { x: 2, y: 3 },
          ],
          [
            { x: 2, y: 2 },
            { x: 3.5, y: 3.5 },
            { x: 2.5, y: 4 },
            { x: 2, y: 3 },
          ],
        ],
      },
      {
        instruction: "Step 4: Finish with two delicate antennae at the top.",
        strokes: [
          [
            { x: 2, y: 1 },
            { x: 1.2, y: 0 },
          ],
          [
            { x: 2, y: 1 },
            { x: 2.8, y: 0 },
          ],
        ],
      },
    ],
  },
  {
    id: "mandala-rangoli",
    title: "Festive Lotus Mandala (Rangoli)",
    difficulty: "Level 3 · Rangoli",
    grid_size: 7,
    description:
      "Vibrant multi-color Rangoli wheel with marigold, lotus pink, and peacock teal petals.",
    cultural_note:
      "Level 3 Rangoli: combines symmetrical petals with rich festival colors.",
    is_ai_generated: 0,
    steps: [
      {
        instruction:
          "Step 1: Draw the inner golden lotus ring around the center.",
        color: "#fbbf24",
        strokes: [
          [
            { x: 3, y: 2 },
            { x: 4, y: 3 },
            { x: 3, y: 4 },
            { x: 2, y: 3 },
            { x: 3, y: 2 },
          ],
        ],
      },
      {
        instruction:
          "Step 2: Add four outer lotus pink petals extending to the edges.",
        color: "#f472b6",
        strokes: [
          [
            { x: 3, y: 2 },
            { x: 2.2, y: 0.8 },
            { x: 3, y: 0 },
            { x: 3.8, y: 0.8 },
            { x: 3, y: 2 },
          ],
          [
            { x: 4, y: 3 },
            { x: 5.2, y: 2.2 },
            { x: 6, y: 3 },
            { x: 5.2, y: 3.8 },
            { x: 4, y: 3 },
          ],
          [
            { x: 3, y: 4 },
            { x: 3.8, y: 5.2 },
            { x: 3, y: 6 },
            { x: 2.2, y: 5.2 },
            { x: 3, y: 4 },
          ],
          [
            { x: 2, y: 3 },
            { x: 0.8, y: 3.8 },
            { x: 0, y: 3 },
            { x: 0.8, y: 2.2 },
            { x: 2, y: 3 },
          ],
        ],
      },
      {
        instruction:
          "Step 3: Frame the four corners with peacock teal Rangoli arcs.",
        color: "#2dd4bf",
        strokes: [
          [
            { x: 0, y: 1.5 },
            { x: 0.8, y: 0.8 },
            { x: 1.5, y: 0 },
          ],
          [
            { x: 4.5, y: 0 },
            { x: 5.2, y: 0.8 },
            { x: 6, y: 1.5 },
          ],
          [
            { x: 6, y: 4.5 },
            { x: 5.2, y: 5.2 },
            { x: 4.5, y: 6 },
          ],
          [
            { x: 1.5, y: 6 },
            { x: 0.8, y: 5.2 },
            { x: 0, y: 4.5 },
          ],
        ],
      },
    ],
  },
];

const countRow = db.prepare("SELECT COUNT(*) as cnt FROM patterns").get();
if (countRow.cnt === 0) {
  const insert = db.prepare(`
    INSERT INTO patterns (id, title, difficulty, grid_size, description, cultural_note, is_ai_generated, steps_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const p of STARTER_PATTERNS) {
    insert.run(
      p.id,
      p.title,
      p.difficulty,
      p.grid_size,
      p.description,
      p.cultural_note,
      p.is_ai_generated,
      JSON.stringify(p.steps)
    );
  }
}

export function listPatterns() {
  const rows = db
    .prepare("SELECT * FROM patterns ORDER BY is_ai_generated DESC, created_at ASC")
    .all();
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    difficulty: r.difficulty,
    gridSize: r.grid_size,
    description: r.description,
    culturalNote: r.cultural_note,
    isAIGenerated: Boolean(r.is_ai_generated),
    steps: JSON.parse(r.steps_json),
  }));
}

export function savePattern(pattern) {
  db.prepare(`
    INSERT INTO patterns (id, title, difficulty, grid_size, description, cultural_note, is_ai_generated, steps_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    pattern.id,
    pattern.title,
    pattern.difficulty,
    pattern.gridSize,
    pattern.description,
    pattern.culturalNote,
    pattern.isAIGenerated ? 1 : 0,
    JSON.stringify(pattern.steps)
  );
  return pattern;
}

export function saveAttempt({
  patternId,
  patternTitle,
  feedback,
  source,
}) {
  db.prepare(`
    INSERT INTO practice_attempts (pattern_id, pattern_title, score, encouragement, feedback_json, source)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    patternId,
    patternTitle,
    Math.round(feedback.score),
    feedback.encouragement,
    JSON.stringify(feedback),
    source
  );
}

export function listAttempts(limit = 10) {
  const rows = db
    .prepare("SELECT * FROM practice_attempts ORDER BY id DESC LIMIT ?")
    .all(limit);
  return rows.map((r) => ({
    id: r.id,
    patternId: r.pattern_id,
    patternTitle: r.pattern_title,
    score: r.score,
    encouragement: r.encouragement,
    feedback: JSON.parse(r.feedback_json),
    source: r.source,
    createdAt: r.created_at,
  }));
}
