import { test } from "node:test";
import assert from "node:assert/strict";
import { CONCEPT_IDS, makeQuestion, giveFeedback, parseAnswer, investorPct, dilutedPct } from "../lib/questions.ts";
import { emptyProgress, recommend } from "../lib/progress.ts";

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

test("worked examples", () => {
  assert.equal(investorPct(8, 2), 20);
  assert.equal(dilutedPct(60, 8, 2), 48);
});

test("input parsing", () => {
  assert.equal(parseAnswer("$10M", "$M"), 10);
  assert.equal(parseAnswer("10,000,000", "$M"), 10);
  assert.equal(parseAnswer("20%", "%"), 20);
  assert.equal(parseAnswer("1,000,000", "shares"), 1e6);
  assert.equal(parseAnswer("1M", "shares"), 1e6);
  assert.equal(parseAnswer("$2.50", "$"), 2.5);
  assert.equal(parseAnswer("abc", "%"), null);
  assert.equal(parseAnswer("", "%"), null);
});

test("thousands of generated questions: answer accepted, each trap rejected with its tip", () => {
  const r = seeded(42);
  for (const c of CONCEPT_IDS) {
    for (let i = 0; i < 2000; i++) {
      const q = makeQuestion(c, r);
      assert.ok(Number.isFinite(q.answer));
      assert.equal(giveFeedback(q, q.answer).correct, true);
      // what a student would type, rounded to 2 decimals
      if (q.unit !== "choice") assert.equal(giveFeedback(q, Math.round(q.answer * 100) / 100).correct, true, q.prompt);
      for (const t of q.traps) {
        // a trap that happens to equal the right answer for these numbers is simply correct
        const f = giveFeedback(q, t.value);
        if (Math.abs(t.value - q.answer) > Math.max(0.06, Math.abs(q.answer) * 0.001)) assert.equal(f.correct, false, q.prompt);
      }
    }
  }
});

test("recommendation follows the weakest concept", () => {
  const p = emptyProgress();
  assert.equal(recommend(p).concept, "post");
  p.attempts.push({ concept: "dilution", correct: false, tip: "", mode: "practice", at: "" });
  assert.equal(recommend(p).concept, "dilution");
});
