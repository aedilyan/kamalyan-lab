// Shared app-level constants (SQLite has no enums, so we centralize the string unions here).

export const ROLES = {
  STUDENT: "STUDENT",
  ADMIN: "ADMIN",
} as const;
export type Role = (typeof ROLES)[keyof typeof ROLES];

export const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const QUESTION_TYPES = ["MCQ", "GRID"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export const ATTEMPT_STATUS = {
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
} as const;

export const CHOICE_LABELS = ["A", "B", "C", "D"] as const;

// SAT Math domains used for tagging + dashboard analytics.
export const MATH_DOMAINS = [
  "Algebra",
  "Advanced Math",
  "Problem-Solving and Data Analysis",
  "Geometry and Trigonometry",
] as const;

/**
 * Approximate a scaled SAT Math score (200-800) from percent-correct.
 * NOTE: College Board's real equating tables are not public — this is a
 * transparent linear approximation for practice feedback only, not a
 * certified score prediction.
 */
export function approximateScaledScore(correct: number, total: number): number {
  if (total <= 0) return 200;
  const pct = correct / total;
  const raw = 200 + pct * 600;
  // round to nearest 10 like the real score scale
  return Math.max(200, Math.min(800, Math.round(raw / 10) * 10));
}
