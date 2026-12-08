"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { QuestionForm } from "@/components/question-form";
import { useProgress } from "@/components/use-progress";
import { TEST_PLAN, giveFeedback, makeQuestion, type Question } from "@/lib/questions";
import type { Attempt } from "@/lib/progress";

export default function Test() {
  const router = useRouter();
  const { update } = useProgress();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Attempt[]>([]);
  const i = answers.length;

  function submit(value: number) {
    const q = questions[i];
    const f = giveFeedback(q, value);
    const all: Attempt[] = [...answers, { concept: q.concept, correct: f.correct, tip: f.tip, mode: "test", at: new Date().toISOString() }];
    setAnswers(all);
    if (all.length === questions.length) {
      const result = {
        score: all.filter((a) => a.correct).length,
        total: all.length,
        missed: [...new Set(all.filter((a) => !a.correct).map((a) => a.concept))],
        at: new Date().toISOString(),
      };
      update((p) => ({ attempts: [...p.attempts, ...all], tests: [...p.tests, result] }));
      router.push("/results");
    }
  }

  if (!questions.length) {
    return (
      <>
        <h1 className="text-2xl font-bold">Final test</h1>
        <Card className="space-y-3">
          <p>{TEST_PLAN.length} questions, no hints or feedback until the end. Leaving the page discards an unfinished test.</p>
          <Button onClick={() => setQuestions(TEST_PLAN.map((c) => makeQuestion(c)))}>Start test</Button>
        </Card>
      </>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Final test</h1>
      {i < questions.length && (
        <>
          <p className="text-sm text-slate-500">Question {i + 1} of {questions.length}</p>
          <Card>
            <QuestionForm key={i} question={questions[i]} onSubmit={submit} submitLabel={i === questions.length - 1 ? "Finish test" : "Next"} />
          </Card>
        </>
      )}
    </>
  );
}
