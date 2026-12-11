import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = "gemini-4-hydrogen";

function getClient() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  return new GoogleGenAI({ apiKey: key });
}

function extractText(outputs = []) {
  return (
    outputs
      .filter((p) => p.type === "text" && typeof p.text === "string")
      .map((p) => p.text)
      .join("") || "{}"
  );
}

export async function generateKolamPattern(theme, gridSize = 5) {
  const ai = getClient();
  const maxCoord = gridSize - 1;

  if (!ai) {
    const mid = Math.floor(gridSize / 2);
    return {
      source: "demo",
      pattern: {
        id: `ai-${Date.now()}`,
        title: `${gridSize}×${gridSize} ${theme}`,
        difficulty: "Beginner",
        gridSize,
        description: `Beginner ${gridSize}×${gridSize} Pulli Kolam inspired by "${theme}" with balanced symmetry.`,
        culturalNote:
          "Demo mode: add GEMINI_API_KEY in backend/.env to generate custom AI patterns live.",
        isAIGenerated: true,
        steps: [
          {
            instruction: `Step 1: Anchor the center diamond around dot (${mid}, ${mid}).`,
            strokes: [
              [
                { x: mid, y: 0 },
                { x: maxCoord, y: mid },
                { x: mid, y: maxCoord },
                { x: 0, y: mid },
                { x: mid, y: 0 },
              ],
            ],
          },
          {
            instruction:
              "Step 2: Add symmetrical corner petals framing the center motif.",
            strokes: [
              [
                { x: 0, y: 1 },
                { x: 0, y: 0 },
                { x: 1, y: 0 },
              ],
              [
                { x: maxCoord - 1, y: 0 },
                { x: maxCoord, y: 0 },
                { x: maxCoord, y: 1 },
              ],
              [
                { x: maxCoord, y: maxCoord - 1 },
                { x: maxCoord, y: maxCoord },
                { x: maxCoord - 1, y: maxCoord },
              ],
              [
                { x: 1, y: maxCoord },
                { x: 0, y: maxCoord },
                { x: 0, y: maxCoord - 1 },
              ],
            ],
          },
        ],
      },
    };
  }

  const response = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: `Design a beginner-friendly Pulli (dot-to-dot) Kolam on a ${gridSize}x${gridSize} dot grid (coordinates x and y from 0 to ${maxCoord}) inspired by "${theme}".
Break it into 3 to 4 clear drawing steps with polylines of {x, y} points between 0 and ${maxCoord}.`,
    response_mime_type: "application/json",
    response_format: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        culturalNote: { type: "string" },
        steps: {
          type: "array",
          items: {
            type: "object",
            properties: {
              instruction: { type: "string" },
              strokes: {
                type: "array",
                items: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      x: { type: "number" },
                      y: { type: "number" },
                    },
                    required: ["x", "y"],
                  },
                },
              },
            },
            required: ["instruction", "strokes"],
          },
        },
      },
      required: ["title", "description", "culturalNote", "steps"],
    },
  });

  const raw = JSON.parse(extractText(response.outputs));
  return {
    source: "gemini",
    pattern: {
      id: `ai-${Date.now()}`,
      title: raw.title || `${gridSize}×${gridSize} ${theme}`,
      difficulty: "Beginner",
      gridSize,
      description: raw.description || `AI-generated ${theme} Kolam`,
      culturalNote: raw.culturalNote || "Generated with Gemini 4 Hydrogen.",
      isAIGenerated: true,
      steps: Array.isArray(raw.steps) ? raw.steps : [],
    },
  };
}

export async function coachKolamDrawing(imageDataUrl, patternTitle, gridSize) {
  const ai = getClient();

  if (!ai) {
    return {
      source: "demo",
      feedback: {
        score: 88,
        encouragement:
          "Lovely rice-flour chalk flow! Your strokes follow the Pulli dot grid nicely.",
        strengths: [
          `Good centering on the ${gridSize}×${gridSize} dot grid.`,
          "Clean contrast and steady line weight across the courtyard canvas.",
        ],
        tips: [
          "Try enabling 4-Way Symmetry Mode to practice mirrored corner loops.",
          "Close each petal loop cleanly at the anchor dot before lifting your brush.",
          "Add GEMINI_API_KEY in server/.env for live multimodal feedback.",
        ],
      },
    };
  }

  const cleanBase64 = imageDataUrl.replace(/^data:image\/\w+;base64,/, "");
  const response = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: [
      {
        type: "text",
        text: `You are a warm South Indian Kolam teacher. A beginner is practicing "${patternTitle}" on a ${gridSize}x${gridSize} Pulli dot grid (white rice-flour chalk on terracotta). Inspect their canvas drawing and return encouraging, actionable feedback.`,
      },
      {
        type: "image",
        data: cleanBase64,
        mime_type: "image/png",
      },
    ],
    response_mime_type: "application/json",
    response_format: {
      type: "object",
      properties: {
        score: { type: "number" },
        encouragement: { type: "string" },
        strengths: { type: "array", items: { type: "string" } },
        tips: { type: "array", items: { type: "string" } },
      },
      required: ["score", "encouragement", "strengths", "tips"],
    },
  });

  const feedback = JSON.parse(extractText(response.outputs));
  return { source: "gemini", feedback };
}
