export interface KolamPoint {
  x: number;
  y: number;
}

export interface KolamStep {
  instruction: string;
  color?: string;
  strokes: KolamPoint[][];
}

export type LearningLevel = 1 | 2 | 3;

export interface KolamPattern {
  id: string;
  title: string;
  difficulty: string;
  gridSize: number;
  description: string;
  culturalNote: string;
  isAIGenerated?: boolean;
  steps: KolamStep[];
}

export interface CoachFeedback {
  score: number;
  encouragement: string;
  strengths: string[];
  tips: string[];
}

export interface PracticeAttempt {
  id: number;
  patternId: string;
  patternTitle: string;
  score: number;
  encouragement: string;
  source: string;
  createdAt: string;
}
