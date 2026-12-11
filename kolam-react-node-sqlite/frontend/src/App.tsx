import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  History,
  Lightbulb,
  Loader2,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  CoachFeedback,
  KolamPattern,
  LearningLevel,
  PracticeAttempt,
} from "./types";
import { KolamPreviewSvg } from "./components/KolamPreviewSvg";
import { KolamCanvas } from "./components/KolamCanvas";
import { FloatingHand } from "./components/FloatingHand";

export default function App() {
  const [level, setLevel] = useState<LearningLevel>(1);
  const [level2AllowColor, setLevel2AllowColor] = useState<boolean>(true);
  const [patterns, setPatterns] = useState<KolamPattern[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlayingDemo, setIsPlayingDemo] = useState<boolean>(false);
  const [showBeginnerGuide, setShowBeginnerGuide] = useState<boolean>(true);
  const [loadingPatterns, setLoadingPatterns] = useState(true);

  const [themePrompt, setThemePrompt] = useState("");
  const [genGridSize, setGenGridSize] = useState<number>(5);
  const [generating, setGenerating] = useState(false);

  const exportPngRef = useRef<(() => string | null) | null>(null);
  const [coaching, setCoaching] = useState(false);
  const [coachResult, setCoachResult] = useState<{
    feedback: CoachFeedback;
    source: string;
  } | null>(null);
  const [attempts, setAttempts] = useState<PracticeAttempt[]>([]);

  const handleExportRef = useCallback((fn: () => string | null) => {
    exportPngRef.current = fn;
  }, []);

  async function loadInitialData() {
    try {
      const [pRes, aRes] = await Promise.all([
        fetch("/api/patterns"),
        fetch("/api/attempts"),
      ]);
      const pJson = await pRes.json();
      const aJson = await aRes.json();
      if (Array.isArray(pJson.patterns) && pJson.patterns.length > 0) {
        setPatterns(pJson.patterns);
        setSelectedId((prev) => prev || pJson.patterns[0].id);
      }
      if (Array.isArray(aJson.attempts)) {
        setAttempts(aJson.attempts);
      }
    } catch (err) {
      console.error("Failed to load from Node/SQLite API:", err);
    } finally {
      setLoadingPatterns(false);
    }
  }

  useEffect(() => {
    loadInitialData();
  }, []);

  const selectedPattern =
    patterns.find((p) => p.id === selectedId) ?? patterns[0];

  const effectiveAllowColor =
    level === 1 ? true : level === 2 ? level2AllowColor : true;
  const effectiveShowDots = level !== 1;

  function switchLevel(nextLevel: LearningLevel) {
    setLevel(nextLevel);
    setIsPlayingDemo(false);
    setStepIndex(0);
    setCoachResult(null);
    if (nextLevel === 2) {
      setGenGridSize(5);
      const l2 = patterns.find((p) => p.gridSize <= 5);
      if (l2) setSelectedId(l2.id);
    } else if (nextLevel === 3) {
      setGenGridSize(7);
      const l3 = patterns.find((p) => p.gridSize >= 7 || p.id.includes("rangoli"));
      if (l3) setSelectedId(l3.id);
    }
  }

  useEffect(() => {
    if (!isPlayingDemo || !selectedPattern) return;
    const total = Math.max(1, selectedPattern.steps.length);
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= total) {
          setIsPlayingDemo(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [isPlayingDemo, selectedPattern]);

  function selectPattern(pattern: KolamPattern) {
    setSelectedId(pattern.id);
    setStepIndex(0);
    setIsPlayingDemo(false);
    setCoachResult(null);
  }

  async function handleGeneratePattern(e: React.FormEvent) {
    e.preventDefault();
    if (!themePrompt.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/patterns/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: themePrompt.trim(),
          gridSize: genGridSize,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate");
      setPatterns((prev) => [json.pattern, ...prev]);
      selectPattern(json.pattern);
      setThemePrompt("");
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  }

  async function handleAskCoach() {
    if (!selectedPattern) return;
    const dataUrl = exportPngRef.current?.();
    if (!dataUrl) return;
    setCoaching(true);
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl: dataUrl,
          patternId: selectedPattern.id,
          patternTitle: selectedPattern.title,
          gridSize: selectedPattern.gridSize,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to coach");
      setCoachResult(json);
      const aRes = await fetch("/api/attempts");
      const aJson = await aRes.json();
      if (Array.isArray(aJson.attempts)) setAttempts(aJson.attempts);
    } catch (err) {
      console.error(err);
    } finally {
      setCoaching(false);
    }
  }

  if (loadingPatterns || !selectedPattern) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fdf8f3] text-[#431407]">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading Kolam Studio from Node.js + SQLite...
        </div>
      </div>
    );
  }

  const totalSteps = Math.max(1, selectedPattern.steps.length);
  const currentStep = selectedPattern.steps[stepIndex];

  return (
    <div className="min-h-screen bg-[#fdf8f3] text-[#291811]">
      <header className="border-b border-amber-900/15 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/kolam-logo.jpg"
              alt="Kolam Studio AI logo"
              className="h-10 w-10 rounded-xl object-cover shadow-xs ring-1 ring-amber-900/15"
            />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-[#431407]">
                Kolam Studio AI
              </h1>
              <p className="text-xs text-stone-600">
                React + Node.js (Express) + SQLite · Terracotta & Rice-Flour
                Canvas
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-900">
            <Database className="h-3.5 w-3.5 text-emerald-700" />
            SQLite Connected · Gemini 4 Hydrogen
          </span>
        </div>
      </header>

      {/* 3-Level Learning Selector */}
      <section className="mx-auto mt-5 max-w-7xl px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => switchLevel(1)}
            className={`rounded-2xl border p-4 text-left transition ${
              level === 1
                ? "border-amber-600 bg-amber-50 shadow-xs"
                : "border-amber-900/15 bg-white hover:border-amber-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Level 1
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                Freehand
              </span>
            </div>
            <p className="mt-1 text-sm font-bold text-[#431407]">
              Freehand Drawing with Color
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              No dots required — warm up freely with vibrant colors & Mirror Mode.
            </p>
          </button>

          <button
            type="button"
            onClick={() => switchLevel(2)}
            className={`rounded-2xl border p-4 text-left transition ${
              level === 2
                ? "border-amber-600 bg-amber-50 shadow-xs"
                : "border-amber-900/15 bg-white hover:border-amber-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Level 2
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                Max 25 Dots
              </span>
            </div>
            <p className="mt-1 text-sm font-bold text-[#431407]">
              Dot Grid (≤25 Dots) + Custom Input
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              Practice 3×3 (9), 4×4 (16), or 5×5 (25) dots with or without color.
            </p>
          </button>

          <button
            type="button"
            onClick={() => switchLevel(3)}
            className={`rounded-2xl border p-4 text-left transition ${
              level === 3
                ? "border-amber-600 bg-amber-50 shadow-xs"
                : "border-amber-900/15 bg-white hover:border-amber-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                Level 3
              </span>
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-800">
                Rangoli
              </span>
            </div>
            <p className="mt-1 text-sm font-bold text-[#431407]">
              Rangoli Design with Color
            </p>
            <p className="mt-0.5 text-xs text-stone-600">
              Festive multi-color mandalas & floral Rangoli patterns.
            </p>
          </button>
        </div>
      </section>

      {showBeginnerGuide && (
        <section className="mx-auto mt-5 max-w-7xl px-6">
          <div className="rounded-2xl border border-amber-300 bg-amber-50/90 p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-[#431407]">
                New to Kolam? Draw your first one in 3 easy steps — no experience needed!
              </p>
              <button
                type="button"
                onClick={() => setShowBeginnerGuide(false)}
                className="text-xs font-medium text-amber-900 underline hover:text-amber-700"
              >
                Hide tips
              </button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-white p-3 text-xs text-stone-700">
                <span className="font-bold text-amber-800">1. Pick a Picture</span>
                <p className="mt-1">
                  Start with <strong>3×3 Mini Lotus</strong> (just 9 dots).
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 text-xs text-stone-700">
                <span className="font-bold text-amber-800">2. Trace the Yellow Line</span>
                <p className="mt-1">
                  Click <strong>Watch Demo</strong> to see each step, then trace over the yellow dashed guide.
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 text-xs text-stone-700">
                <span className="font-bold text-amber-800">3. Try Mirror Mode (1→4)</span>
                <p className="mt-1">
                  Turn on <strong>Mirror Mode</strong> to draw one corner and watch all 4 sides match!
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      <main className="mx-auto grid max-w-7xl gap-6 px-6 py-6 lg:grid-cols-12">
        {/* Left: AI Generator + SQLite Picture Gallery */}
        <aside className="space-y-5 lg:col-span-4">
          <form
            onSubmit={handleGeneratePattern}
            className="rounded-2xl border border-amber-900/15 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <Wand2 className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-semibold text-[#431407]">
                AI Kolam Picture Generator
              </h2>
            </div>
            <p className="mt-1 text-xs text-stone-600">
              Generate a beginner Pulli picture & save it directly to SQLite.
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={themePrompt}
                onChange={(e) => setThemePrompt(e.target.value)}
                placeholder="e.g., Sun, Tulsi Leaf, Peacock"
                className="w-full rounded-lg border border-stone-200 px-3 py-2 text-xs focus:border-amber-600 focus:outline-none"
              />
              <select
                value={genGridSize}
                onChange={(e) => setGenGridSize(Number(e.target.value))}
                className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-2 text-xs font-medium"
                aria-label="Grid size"
              >
                <option value={3}>3×3 (9 dots)</option>
                <option value={4}>4×4 (16 dots)</option>
                <option value={5}>5×5 (25 dots)</option>
                {level === 3 && <option value={7}>7×7 (Rangoli)</option>}
              </select>
            </div>
            <button
              type="submit"
              disabled={generating || !themePrompt.trim()}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#7c2d12] px-3 py-2 text-xs font-medium text-white hover:bg-[#63220d] disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              )}
              Generate & Save to SQLite
            </button>
          </form>

          <div className="rounded-2xl border border-amber-900/15 bg-white p-4 shadow-xs">
            <h2 className="text-sm font-semibold text-[#431407]">
              Beginner Pulli Picture Gallery ({patterns.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {patterns.map((pattern) => {
                const isSelected = pattern.id === selectedPattern.id;
                return (
                  <button
                    key={pattern.id}
                    type="button"
                    onClick={() => selectPattern(pattern)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? "border-amber-600 bg-amber-50/70 shadow-xs"
                        : "border-stone-200 bg-white hover:border-amber-300"
                    }`}
                  >
                    <KolamPreviewSvg pattern={pattern} size={76} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-[#431407]">
                          {pattern.title}
                        </p>
                        {pattern.id === "lotus-3x3" && (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                            Start Here
                          </span>
                        )}
                        {pattern.isAIGenerated && (
                          <span className="rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                            AI
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-stone-600">
                        {pattern.description}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-amber-800">
                        {pattern.gridSize}×{pattern.gridSize} Easy Dots ({pattern.gridSize * pattern.gridSize} dots) ·{" "}
                        {pattern.steps.length} steps
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Center: Terracotta Canvas */}
        <section className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-amber-900/15 bg-white p-5 shadow-xs">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#431407]">
                  {level === 1
                    ? "Level 1: Freehand Color Canvas"
                    : selectedPattern.title}
                </h2>
                <p className="text-xs text-stone-600">
                  {level === 1
                    ? "Draw freely with any color—no dot rules or guides!"
                    : selectedPattern.culturalNote}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {level === 2 && (
                  <button
                    type="button"
                    onClick={() => setLevel2AllowColor((v) => !v)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                      level2AllowColor
                        ? "border-amber-300 bg-amber-100 text-amber-900"
                        : "border-stone-300 bg-stone-100 text-stone-700"
                    }`}
                  >
                    {level2AllowColor ? "Color: ON" : "White Only"}
                  </button>
                )}
                {level !== 1 && (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                    Step {stepIndex + 1} / {totalSteps}
                  </span>
                )}
              </div>
            </div>

            {level !== 1 && (
              <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5">
                <p className="text-xs font-medium text-amber-950">
                  {currentStep?.instruction ?? "Practice freely on the dot grid."}
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    disabled={stepIndex === 0}
                    className="rounded-md border border-amber-300 bg-white p-1 text-amber-900 hover:bg-amber-100 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setStepIndex((i) => Math.min(totalSteps - 1, i + 1))
                    }
                    disabled={stepIndex >= totalSteps - 1}
                    className="rounded-md border border-amber-300 bg-white p-1 text-amber-900 hover:bg-amber-100 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <KolamCanvas
              pattern={selectedPattern}
              level={level}
              allowColor={effectiveAllowColor}
              showDots={effectiveShowDots}
              currentStepIndex={stepIndex}
              isPlayingDemo={isPlayingDemo}
              onTogglePlayDemo={() => {
                if (!isPlayingDemo && stepIndex >= totalSteps - 1) {
                  setStepIndex(0);
                }
                setIsPlayingDemo((v) => !v);
              }}
              onExportRef={handleExportRef}
            />
          </div>
        </section>

        {/* Right: AI Drawing Coach + SQLite Practice History */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl border border-amber-900/15 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-semibold text-[#431407]">
                AI Drawing Coach
              </h2>
            </div>
            <p className="mt-1 text-xs text-stone-600">
              Ask Gemini to review your dot alignment & symmetry (saved to
              SQLite).
            </p>
            <button
              type="button"
              onClick={handleAskCoach}
              disabled={coaching}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {coaching ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Check My Drawing
            </button>

            {coachResult && (
              <div className="mt-4 space-y-3 border-t border-stone-100 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-700">
                    Symmetry & Flow Score
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                    {coachResult.feedback.score} / 100
                  </span>
                </div>
                <p className="rounded-lg bg-amber-50/80 p-2.5 text-xs leading-relaxed text-amber-950">
                  {coachResult.feedback.encouragement}
                </p>
                <div>
                  <h3 className="flex items-center gap-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" /> What Looks Great
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-stone-600">
                    {coachResult.feedback.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="flex items-center gap-1 text-xs font-semibold text-amber-800">
                    <Lightbulb className="h-3.5 w-3.5" /> Next Practice Tips
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-stone-600">
                    {coachResult.feedback.tips.map((t, i) => (
                      <li key={i}>• {t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-amber-900/15 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-amber-700" />
              <h2 className="text-sm font-semibold text-[#431407]">
                Recent Practice (SQLite)
              </h2>
            </div>
            {attempts.length === 0 ? (
              <p className="mt-2 text-xs text-stone-500">
                No scored attempts yet. Click "Analyze My Kolam" after drawing!
              </p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {attempts.slice(0, 5).map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50 px-2.5 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-stone-800">
                      {a.patternTitle}
                    </span>
                    <span className="ml-2 shrink-0 rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">
                      {a.score}/100
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
      <FloatingHand />
    </div>
  );
}
