"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseAnswer, type Question } from "@/lib/questions";

const HINTS = { "$M": "in $ millions, e.g. 12", "%": "percent, e.g. 25", "$": "dollars per share, e.g. 2.50", shares: "number of shares, e.g. 500,000", choice: "" };

export function QuestionForm({ question, onSubmit, locked, submitLabel }: {
  question: Question; onSubmit: (value: number) => void; locked?: boolean; submitLabel: string;
}) {
  const [text, setText] = useState("");
  const [choice, setChoice] = useState<number | null>(null);
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (locked) return;
    const value = question.unit === "choice" ? choice : parseAnswer(text, question.unit);
    if (value === null) {
      setError(question.unit === "choice" ? "Choose an option first." : "Enter a number first.");
      return;
    }
    setError("");
    onSubmit(value);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-lg font-medium">{question.prompt}</p>
      {question.unit === "choice" ? (
        <fieldset className="space-y-2" disabled={locked}>
          <legend className="sr-only">Choose one answer</legend>
          {question.options!.map((o, i) => (
            <label key={o} className="flex cursor-pointer items-center gap-3 rounded-md border border-slate-300 p-3 has-checked:border-indigo-600 has-checked:bg-indigo-50">
              <input type="radio" name="choice" checked={choice === i} onChange={() => setChoice(i)} />
              {o}
            </label>
          ))}
        </fieldset>
      ) : (
        <label className="block">
          <span className="text-sm text-slate-500">Your answer ({HINTS[question.unit]})</span>
          <Input value={text} onChange={(e) => setText(e.target.value)} disabled={locked} inputMode="decimal" autoComplete="off" className="mt-1" />
        </label>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {!locked && <Button type="submit">{submitLabel}</Button>}
    </form>
  );
}
