"use client";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useProgress } from "@/components/use-progress";
import { recommend } from "@/lib/progress";
import { CONCEPTS } from "@/lib/questions";

export default function Home() {
  const { progress, ready } = useProgress();
  const next = recommend(progress);
  return (
    <>
      <h1 className="text-3xl font-bold">How much of your company will you still own?</h1>
      <p className="text-slate-600">Learn pre-money, post-money and dilution, practice with feedback on your mistakes, then test yourself.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/learn" className={buttonVariants()}>Start learning</Link>
        <Link href="/practice" className={buttonVariants({ variant: "outline" })}>Go to practice</Link>
      </div>
      {ready && (
        <Card>
          <h2 className="font-semibold">Recommended next</h2>
          <p className="mt-1">{next.concept ? CONCEPTS[next.concept].name : "Final test"}</p>
          <p className="text-sm text-slate-500">{next.reason}</p>
          <Link href={next.concept ? `/practice?concept=${next.concept}` : "/test"} className={buttonVariants({ className: "mt-3" })}>
            {next.concept ? "Practice this" : "Take the test"}
          </Link>
        </Card>
      )}
    </>
  );
}
