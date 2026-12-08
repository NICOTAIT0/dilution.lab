import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CONCEPTS, CONCEPT_IDS } from "@/lib/questions";

export default function Learn() {
  return (
    <>
      <h1 className="text-2xl font-bold">The concepts</h1>
      <p className="text-slate-600">Read the rule and the example, then practice that concept.</p>
      {CONCEPT_IDS.map((id) => {
        const c = CONCEPTS[id];
        return (
          <Card key={id} className="space-y-2">
            <h2 className="font-semibold">{c.name}</h2>
            <p className="rounded-md bg-indigo-50 p-3 font-mono text-sm">{c.rule}</p>
            <p>{c.explain}</p>
            <p className="text-sm text-slate-600"><strong>Example:</strong> {c.example}</p>
            <Link href={`/practice?concept=${id}`} className={buttonVariants({ variant: "outline" })}>Practice</Link>
          </Card>
        );
      })}
    </>
  );
}
