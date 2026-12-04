"use client";

import { useState } from "react";
import { Brief } from "@/components/Brief";
import { Intake, type IntakeValues } from "@/components/Intake";
import { Working, type StepState } from "@/components/Working";
import { resolvePlace } from "@/lib/places";
import { DEMO, replaySample } from "@/lib/replay";
import type { Result, StepId, StreamEvent } from "@/lib/types";

type Phase = "intake" | "working" | "brief";

async function* liveEvents(body: FormData): AsyncGenerator<StreamEvent> {
  const res = await fetch("/api/analyze", { method: "POST", body });
  if (!res.body) throw new Error("No response");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) if (line.trim()) yield JSON.parse(line) as StreamEvent;
  }
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("intake");
  const [address, setAddress] = useState("");
  const [steps, setSteps] = useState<Partial<Record<StepId, StepState>>>({});
  const [notes, setNotes] = useState<Partial<Record<StepId, string>>>({});
  const [searches, setSearches] = useState<string[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string>();
  const [lastIntake, setLastIntake] = useState<IntakeValues>();

  async function run(events: AsyncGenerator<StreamEvent>, label: string) {
    setError(undefined);
    setSteps({});
    setNotes({});
    setSearches([]);
    setAddress(label);
    setPhase("working");
    window.scrollTo({ top: 0 });

    try {
      for await (const e of events) {
        if (e.type === "step") {
          setSteps((s) => ({ ...s, [e.id]: e.state }));
          if (e.note) setNotes((n) => ({ ...n, [e.id]: e.note }));
        } else if (e.type === "search") {
          setSearches((q) => [...q, e.query]);
        } else if (e.type === "result") {
          setResult(e.result);
          setPhase("brief");
          window.scrollTo({ top: 0 });
          return;
        } else if (e.type === "error") {
          throw new Error(e.message);
        }
      }
      throw new Error("The check stopped before it finished. Try again.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setPhase("intake");
    }
  }

  function submit(v: IntakeValues) {
    setLastIntake(v);
    if (DEMO) {
      // The static demo has no server: show the sample case for the tenant's city.
      const city = resolvePlace(v.zip)?.city ?? "nyc";
      return sample(city);
    }
    const fd = new FormData();
    for (const k of ["zip", "address", "unit", "issue", "details", "startedOn", "contacted"] as const) fd.set(k, v[k]);
    fd.set("questions", JSON.stringify(v.questions));
    fd.set("facts", JSON.stringify(v.facts));
    v.files.forEach((f) => fd.append("files", f));
    v.photos.forEach((f) => fd.append("photos", f));
    run(liveEvents(fd), [v.address, v.unit].filter(Boolean).join(", "));
  }

  function sample(which: "nyc" | "sf") {
    const label = which === "nyc" ? "418 Halsey Example St, Apt 3R, Brooklyn" : "2290 Example Ave, Unit 4, San Francisco";
    if (DEMO) return run(replaySample(which), label);
    const fd = new FormData();
    fd.set("sample", which);
    run(liveEvents(fd), label);
  }

  return (
    <div key={phase} className="animate-[fadein_.35s_ease-out_both] motion-reduce:animate-none">
      {phase === "working" ? (
        <Working address={address} steps={steps} notes={notes} searches={searches} />
      ) : phase === "brief" && result ? (
        <Brief
          result={result}
          onReset={() => {
            setResult(null);
            setError(undefined);
            setPhase("intake");
          }}
        />
      ) : (
        <Intake onSubmit={submit} onSample={sample} error={error} initial={error ? lastIntake : undefined} />
      )}
    </div>
  );
}
