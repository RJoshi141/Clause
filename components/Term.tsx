"use client";

import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { termMatcher } from "@/lib/glossary";

type Ctx = { glossary: Record<string, string>; re: RegExp };
const GlossaryContext = createContext<Ctx | null>(null);

export function GlossaryProvider({ glossary, children }: { glossary: Record<string, string>; children: ReactNode }) {
  const value = useMemo(() => ({ glossary, re: termMatcher(glossary) }), [glossary]);
  return <GlossaryContext.Provider value={value}>{children}</GlossaryContext.Provider>;
}

/** Renders text with known terms turned into tap-to-explain definitions (first use per block). */
export function Explain({ children }: { children: string }) {
  const ctx = useContext(GlossaryContext);
  if (!ctx || !children) return <>{children}</>;

  const parts: ReactNode[] = [];
  const used = new Set<string>();
  let last = 0;
  for (const m of children.matchAll(ctx.re)) {
    const word = m[0];
    const key = Object.keys(ctx.glossary).find((k) => k.toLowerCase() === word.toLowerCase());
    if (!key || used.has(key.toLowerCase())) continue;
    used.add(key.toLowerCase());
    parts.push(children.slice(last, m.index));
    parts.push(<Term key={m.index} word={word} definition={ctx.glossary[key]} />);
    last = (m.index ?? 0) + word.length;
  }
  parts.push(children.slice(last));
  return <>{parts}</>;
}

export function Term({ word, definition }: { word: string; definition: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);

  // Keep the definition on screen on narrow phones.
  useEffect(() => {
    if (!open || !pop.current) return;
    const r = pop.current.getBoundingClientRect();
    const overflow = r.right - (window.innerWidth - 12);
    setShift(overflow > 0 ? -Math.min(overflow, r.left - 12) : 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative inline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="cursor-help underline decoration-pen/60 decoration-dotted decoration-[1.5px] underline-offset-[3px] hover:decoration-pen"
      >
        {word}
      </button>
      {open && (
        <span
          id={id}
          ref={pop}
          role="note"
          style={{ translate: shift ? `${shift}px 0` : undefined }}
          className="absolute left-0 top-full z-20 mt-2 block w-72 max-w-[80vw] animate-[fadein_.15s_ease-out_both] rounded-xl bg-ink p-4 text-left text-[14px] font-normal leading-snug text-white shadow-xl motion-reduce:animate-none"
        >
          <span className="mb-1 block font-semibold">{word}</span>
          {definition}
        </span>
      )}
    </span>
  );
}
