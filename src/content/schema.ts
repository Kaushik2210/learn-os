export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  questions: QuizQuestion[];
}

export interface VisualizationRef {
  /** Key into the visualization component registry, e.g. "sync/race-condition". */
  component: string;
  props?: Record<string, unknown>;
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  concept: {
    body: string; // markdown-ish plain text, rendered with simple formatting
    keyPoints: string[];
  };
  visualization?: VisualizationRef;
  quiz?: Quiz;
  xpReward: number;
  estimatedMinutes: number;
}

export interface Unit {
  slug: string;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  colorAccent: "violet" | "cyan" | "amber" | "emerald" | "rose";
  status: "available" | "coming-soon";
  lessons: Lesson[];
}

export function getUnitTotalXp(unit: Unit): number {
  return unit.lessons.reduce((sum, lesson) => sum + lesson.xpReward, 0);
}
