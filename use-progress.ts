"use client";
import { useCallback, useEffect, useState } from "react";
import { emptyProgress, type Progress } from "@/lib/progress";

const KEY = "dilution-lab-v1";

function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (p && Array.isArray(p.attempts) && Array.isArray(p.tests)) return p;
  } catch {}
  return emptyProgress();
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [ready, setReady] = useState(false);
  useEffect(() => { setProgress(load()); setReady(true); }, []);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    const next = fn(load());
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
    setProgress(next);
  }, []);

  return { progress, ready, update };
}
