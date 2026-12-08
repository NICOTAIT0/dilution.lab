"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { QuestionForm } from "@/components/question-form";
import { useProgress } from "@/components/use-progress";
import { CONCEPTS, CONCEPT_IDS, formatAnswer, giveFeedback, makeQuestion, type ConceptId, type Feedback, type Question } from "@/lib/questions";

function Practice() {
  const params = useSearchParams();
  const router = useRouter();
  const asked = params.get("concept") as ConceptId;
  const concept: ConceptId = CONCEPT_IDS.includes(asked) ? asked : "post";
  const { update } = useProgress();
  const [item, setItem] = useState<{ q: Question; n: number } | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  function next() {
    setFeedback(null);
    setItem((prev) => {
      let q = makeQuestion(concept);
      for (let i = 0; i < 10 && q.prompt === prev?.q.prompt; i++) q = makeQuestion(concept);
      return { q, n: (prev?.n ?? 0) + 1 };
    });
  }
  // Questions are random, so create them in the browser only.
  useEffect(next, [concept]);

  function submit(value: number) {
    const f = giveFeedback(item!.q, value);
    setFeedback(f);
    update((p) => ({ ...p, attempts: [...p.attempts, { concept: item!.q.concept, correct: f.correct, tip: f.tip, mode: "practice", at: new Date().toISOString() }] }));
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Practice</h1>
      <label className="block text-sm text-slate-500">
        Concept
        <select value={concept} onChange={(e) => router.replace(`/practice?concept=${e.target.value}`)} className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900">
          {CONCEPT_IDS.map((id) => <option key={id} value={id}>{CONCEPTS[id].name}</option>)}
        </select>
      </label>
      {item && item.q.concept === concept && (
        <Card>
          <QuestionForm key={item.n} question={item.q} onSubmit={submit} locked={!!feedback} submitLabel="Check answer" />
        </Card>
      )}
      <div aria-live="polite">
        {feedback && item && (
          <Card className={feedback.correct ? "border-green-300 bg-green-50" : "border-amber-300 bg-amber-50"}>
            <h2 className="font-semibold">{feedback.correct ? "✓ Correct" : "✗ Not yet"}</h2>
            <p className="mt-2"><span className="mr-2 rounded bg-white px-2 py-0.5 text-xs font-medium text-slate-600">Simulated AI feedback</span>{feedback.tip}</p>
            <p className="mt-3 font-medium">Answer: {formatAnswer(item.q)}</p>
            <ol className="ml-5 list-decimal text-sm">{item.q.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <Button onClick={next} className="mt-4">Next question</Button>
          </Card>
        )}
      </div>
    </>
  );
}

export default function Page() {
  return <Suspense><Practice /></Suspense>;
}
