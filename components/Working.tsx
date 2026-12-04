"use client";

import { useEffect, useState } from "react";
import type { StepId } from "@/lib/types";
import { Check, Header, Spinner } from "./ui";

export type StepState = "pending" | "active" | "done" | "skipped";

const STEPS: { id: StepId; label: string }[] = [
  { id: "place", label: "Finding the laws for your neighborhood" },
  { id: "lease", label: "Reading your lease and photos" },
  { id: "records", label: "Looking up your building's record" },
  { id: "research", label: "Checking the latest rules" },
  { id: "brief", label: "Writing your brief" },
];

export function Working({
  address,
  steps,
  notes,
  searches,
}: {
  address: string;
  steps: Partial<Record<StepId, StepState>>;
  notes: Partial<Record<StepId, string>>;
  searches: string[];
}) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // "Writing your brief" becomes active once research is done but before the result lands.
  const state = (id: StepId): StepState => {
    if (id === "brief" && steps.research === "done" && !steps.brief) return "active";
    return steps[id] ?? "pending";
  };

  return (
    <div>
      <Header />
      <main className="mx-auto max-w-2xl px-5 pb-24 pt-10 sm:px-8">
        <p className="text-ink-2">{address}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Checking your case</h1>
        <p className="mt-3 text-ink-2">
          This takes a minute or two. We&rsquo;re reading the actual rules, not guessing.
        </p>

        <div aria-hidden className="mt-10 rounded-[3px] bg-paper p-6 font-serif text-[14px] leading-[1.9] text-ink-3 shadow-[0_1px_0_#c9cfca,0_14px_30px_-18px_rgba(21,32,43,.25)]">
          {[
            "1. Parties. This agreement is entered into by and between Landlord and Tenant.",
            "7. Repairs. Landlord shall maintain the premises in good and habitable condition.",
            "9. Entry. Landlord may enter the premises upon reasonable notice to Tenant.",
            "12. Deposit. Tenant shall deposit the sum stated above as security.",
          ].map((line, i) => (
            <p key={i}>
              <span className="hl hl-sweep text-ink" style={{ animationDelay: `${i * 0.9}s`, animationDuration: "1.4s" }}>
                {line}
              </span>
            </p>
          ))}
        </div>

        <ol aria-live="polite" className="mt-10 space-y-5">
          {STEPS.map((s) => {
            const st = state(s.id);
            return (
              <li key={s.id} className="flex gap-4">
                <StatusIcon state={st} />
                <div className="min-w-0 pt-px">
                  <p className={st === "pending" ? "text-ink-3" : st === "skipped" ? "text-ink-3 line-through" : "font-medium"}>
                    {s.label}
                  </p>
                  {notes[s.id] && <p className="mt-0.5 text-sm text-ink-2">{notes[s.id]}</p>}
                  {s.id === "research" && searches.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {searches.map((q, i) => (
                        <li key={i} className="animate-[fadein_.4s_ease-out_both] truncate text-sm text-pen motion-reduce:animate-none">
                          Searched &ldquo;{q}&rdquo;
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-10 text-sm tabular-nums text-ink-3">{secs}s</p>
      </main>
    </div>
  );
}

function StatusIcon({ state }: { state: StepState }) {
  const base = "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full";
  if (state === "done") return <span className={`${base} bg-green text-white`}><Check className="size-3.5" /><span className="sr-only">Done</span></span>;
  if (state === "active") return <span className={`${base} text-pen`}><Spinner className="size-5" /><span className="sr-only">In progress</span></span>;
  if (state === "skipped") return <span className={`${base} ring-1 ring-rule`}><span className="h-px w-2.5 bg-ink-3" /><span className="sr-only">Skipped</span></span>;
  return <span className={`${base} ring-1 ring-rule`}><span className="sr-only">Waiting</span></span>;
}
