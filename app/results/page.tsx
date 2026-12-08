"use client";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useProgress } from "@/components/use-progress";
import { emptyProgress, mastery, recommend } from "@/lib/progress";
import { CONCEPTS, CONCEPT_IDS } from "@/lib/questions";

export default function Results() {
  const { progress, ready, update } = useProgress();
  if (!ready) return null;
  const last = progress.tests.at(-1);
  const next = recommend(progress);

  return (
    <>
      <h1 className="text-2xl font-bold">Results</h1>
      <Card>
        <h2 className="font-semibold">Latest test</h2>
        {last ? (
          <>
            <p className="text-4xl font-bold">{last.score} / {last.total}</p>
            <p className="text-sm text-slate-600">
              {last.missed.length ? `Missed: ${last.missed.map((c) => CONCEPTS[c].name).join(", ")}` : "No concepts missed."}
            </p>
          </>
        ) : <p className="text-slate-600">No test taken yet.</p>}
      </Card>

      <Card className="space-y-3">
        <h2 className="font-semibold">Mastery (last 5 tries per concept)</h2>
        {CONCEPT_IDS.map((id) => {
          const m = mastery(progress, id);
          const tip = progress.attempts.findLast((a) => a.concept === id && !a.correct)?.tip;
          return (
            <div key={id}>
              <div className="flex justify-between gap-3 text-sm">
                <span>{CONCEPTS[id].name}</span>
                <span className="shrink-0 text-slate-500">{m.tries ? `${Math.round(m.rate * 100)}% of ${m.tries}` : "Not tried"}</span>
              </div>
              <div className="mt-1 h-2 rounded bg-slate-200"><div className="h-2 rounded bg-indigo-600" style={{ width: `${m.rate * 100}%` }} /></div>
              {tip && m.rate < 0.8 && <p className="mt-1 text-xs text-slate-600">Last mistake: {tip}</p>}
            </div>
          );
        })}
      </Card>

      <Card>
        <h2 className="font-semibold">What to do next</h2>
        <p className="mt-1">{next.concept ? `Practice ${CONCEPTS[next.concept].name}. ` : ""}{next.reason}</p>
        <Link href={next.concept ? `/practice?concept=${next.concept}` : "/test"} className={buttonVariants({ className: "mt-3" })}>
          {next.concept ? "Practice this" : "Take the test"}
        </Link>
      </Card>

      <Button variant="ghost" onClick={() => { if (confirm("Delete all saved progress on this device?")) update(emptyProgress); }}>
        Reset progress
      </Button>
    </>
  );
}
