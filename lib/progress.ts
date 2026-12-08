import type { ConceptId } from "./questions.ts";
import { CONCEPT_IDS } from "./questions.ts";

export interface Attempt { concept: ConceptId; correct: boolean; tip: string; mode: "practice" | "test"; at: string }
export interface TestResult { score: number; total: number; missed: ConceptId[]; at: string }
export interface Progress { attempts: Attempt[]; tests: TestResult[] }

export const emptyProgress = (): Progress => ({ attempts: [], tests: [] });

// Accuracy over the last five tries, so improvement shows quickly.
export function mastery(p: Progress, c: ConceptId) {
  const recent = p.attempts.filter((a) => a.concept === c).slice(-5);
  return { tries: recent.length, rate: recent.length ? recent.filter((a) => a.correct).length / recent.length : 0 };
}

// Personalization: weakest tried concept below 80%, else first untried, else the test.
export function recommend(p: Progress): { concept: ConceptId | null; reason: string } {
  const stats = CONCEPT_IDS.map((c) => ({ c, ...mastery(p, c) }));
  const weak = stats.filter((s) => s.tries > 0 && s.rate < 0.8).sort((a, b) => a.rate - b.rate)[0];
  if (weak) return { concept: weak.c, reason: `You got ${Math.round(weak.rate * 100)}% of your recent tries right.` };
  const fresh = stats.find((s) => s.tries === 0);
  if (fresh) return { concept: fresh.c, reason: "You have not practiced this yet." };
  return { concept: null, reason: "You are at 80% or higher on every concept. Take the final test." };
}
