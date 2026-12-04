"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ISSUES, SUGGESTED_QUESTIONS, placeLabel, resolvePlace } from "@/lib/places";
import type { IssueId, LandlordContact, LeaseFacts } from "@/lib/types";
import Link from "next/link";
import { Button, Check, Footer, Header } from "./ui";
import { LeaseSheet } from "./LeaseSheet";
import { ISSUE_ICON } from "./icons";
import { DEMO } from "@/lib/replay";
import { Compass, FileText, ListChecks, MapPin, MessageCircleQuestion, MessageSquareText, Scale, Upload, type LucideIcon } from "lucide-react";

export interface IntakeValues {
  issue: IssueId | "";
  zip: string;
  address: string;
  unit: string;
  details: string;
  startedOn: string;
  contacted: LandlordContact;
  questions: string[];
  files: File[];
  photos: File[];
  facts: LeaseFacts;
}

const EMPTY: IntakeValues = {
  issue: "",
  zip: "",
  address: "",
  unit: "",
  details: "",
  startedOn: "",
  contacted: "not-yet",
  questions: [],
  files: [],
  photos: [],
  facts: {},
};

const DOC_TYPES = "application/pdf,image/jpeg,image/png,image/webp";
const PHOTO_TYPES = "image/jpeg,image/png,image/webp";

const STEPS: { short: string; title: string; hint: string; icon: LucideIcon }[] = [
  { short: "Need", title: "What do you need help with?", hint: "Pick the closest one. You can add details next.", icon: Compass },
  { short: "Home", title: "Where do you live?", hint: "Your ZIP code decides which laws apply.", icon: MapPin },
  { short: "Details", title: "Tell us what’s happening", hint: "A few sentences is plenty.", icon: MessageSquareText },
  { short: "Questions", title: "Anything you want answered?", hint: "Optional. Tap a common question or ask your own.", icon: MessageCircleQuestion },
  { short: "Documents", title: "Add your lease and photos", hint: "Optional, but they make your answer specific to you.", icon: FileText },
];

const HOW: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Upload, title: "Tell us what’s wrong", body: "Pick your issue, add your lease or photos, and ask your own questions." },
  { icon: Scale, title: "We check the law", body: "Your lease against current city and state rules, plus your building’s record." },
  { icon: ListChecks, title: "You get a plan", body: "Plain answers, what to do first, and where to file if it comes to that." },
];

export function Intake({
  onSubmit,
  onSample,
  error,
  initial,
}: {
  onSubmit: (v: IntakeValues) => void;
  onSample: (which: "nyc" | "sf") => void;
  error?: string;
  initial?: IntakeValues;
}) {
  const [v, setV] = useState<IntakeValues>(initial ?? EMPTY);
  const [step, setStep] = useState(initial ? STEPS.length - 1 : 0);
  const [tried, setTried] = useState(false);
  const formRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const set = <K extends keyof IntakeValues>(k: K, val: IntakeValues[K]) => setV((p) => ({ ...p, [k]: val }));

  const zipDone = /^\d{5}$/.test(v.zip);
  const place = useMemo(() => (zipDone ? resolvePlace(v.zip) : null), [v.zip, zipDone]);
  const last = STEPS.length - 1;

  const problems: string[] = [
    [!v.issue && "Pick what you need help with."],
    [!v.address.trim() && "Enter your street address.", !place && "Enter a San Francisco or New York City ZIP code."],
    [v.details.trim().length < 10 && "Add a sentence or two about what's happening."],
    [],
    [],
  ][step].filter(Boolean) as string[];

  useEffect(() => {
    if (initial || error) formRef.current?.scrollIntoView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setTried(false);
    headingRef.current?.focus({ preventScroll: true });
    const top = formRef.current?.getBoundingClientRect().top ?? 0;
    if (top < -40) formRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [step]);

  function next(e?: React.FormEvent) {
    e?.preventDefault();
    if (problems.length) {
      setTried(true);
      return;
    }
    if (step < last) setStep(step + 1);
    else onSubmit(v);
  }

  return (
    <div>
      <Header>
        <span className="hidden sm:block">
          <Button variant="quiet" onClick={() => onSample("nyc")}>
            See a sample case
          </Button>
        </span>
      </Header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:pb-24 lg:pt-12">
        <div className="max-w-xl">
          <h1 className="text-[2.6rem] font-bold leading-[1.04] tracking-[-0.025em] sm:text-[3.4rem]">
            Know what your landlord owes you.
          </h1>
          <p className="mt-5 max-w-[32rem] text-lg leading-relaxed text-ink-2">
            Tell us what&rsquo;s going on. Clause checks your lease against San Francisco or New York City law and tells you
            what to do first.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}>Get started</Button>
            <Button variant="quiet" onClick={() => onSample("sf")}>
              See a sample case
            </Button>
          </div>
          <p className="mt-6 text-sm text-ink-3">Free. About two minutes. Nothing you upload is saved.</p>
        </div>
        <LeaseSheet />
      </section>

      {/* How it works */}
      <section aria-labelledby="how-h" className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 lg:pb-20">
        <h2 id="how-h" className="sr-only">
          How it works
        </h2>
        <ol className="grid gap-8 sm:grid-cols-3 sm:gap-10">
          {HOW.map((h, i) => (
            <li key={h.title} className="flex gap-4">
              <span aria-hidden className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-paper text-pen ring-1 ring-rule">
                <h.icon className="size-5" strokeWidth={1.9} />
                <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-ink text-[11px] font-semibold text-white">{i + 1}</span>
              </span>
              <span>
                <span className="block font-semibold">{h.title}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-ink-2">{h.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Stepper */}
      <section ref={formRef} className="scroll-mt-2 border-t border-rule bg-paper/60">
        <div className="mx-auto max-w-2xl px-5 py-12 sm:px-8 sm:py-16">
          <Progress step={step} onJump={(i) => i < step && setStep(i)} />

          <form onSubmit={next} noValidate className="mt-10">
            <h2 ref={headingRef} tabIndex={-1} className="flex items-center gap-3.5 text-[1.75rem] font-bold leading-tight tracking-[-0.02em] outline-none sm:text-3xl">
              <StepIcon icon={STEPS[step].icon} />
              {STEPS[step].title}
            </h2>
            <p className="mt-2 text-ink-2">{STEPS[step].hint}</p>

            <div key={step} className="mt-8 animate-[fadein_.25s_ease-out_both] motion-reduce:animate-none">
              {step === 0 && (
                <fieldset>
                  <legend className="sr-only">What you need help with</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ISSUES.map((i) => {
                      const on = v.issue === i.id;
                      return (
                      <label key={i.id} className="cursor-pointer">
                        <input
                          type="radio"
                          name="issue"
                          value={i.id}
                          checked={v.issue === i.id}
                          onChange={() => set("issue", i.id)}
                          onClick={(e) => {
                            // Mouse/touch picks move on; keyboard users still confirm with Continue.
                            if (e.detail > 0) setTimeout(() => setStep(1), 220);
                          }}
                          className="peer sr-only"
                        />
                        <span
                          className={`flex h-full items-center gap-3.5 rounded-xl px-4 py-3 ring-1 transition-all duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pen active:scale-[.985] ${
                            on ? "bg-ink ring-ink" : "bg-paper ring-rule hover:-translate-y-px hover:shadow-[0_6px_16px_-10px_rgba(21,32,43,.35)] hover:ring-ink-3"
                          }`}
                        >
                          <IssueIcon id={i.id} on={on} />
                          <span className="min-w-0">
                            <span className={`block text-[15px] font-semibold ${on ? "text-white" : ""}`}>{i.label}</span>
                            <span className={`mt-0.5 block text-sm ${on ? "text-white/70" : "text-ink-3"}`}>{i.hint}</span>
                          </span>
                        </span>
                      </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <Field label="Street address" htmlFor="address">
                    <input
                      id="address"
                      autoComplete="street-address"
                      placeholder="e.g. 418 Halsey St"
                      value={v.address}
                      onChange={(e) => set("address", e.target.value)}
                      className={input}
                    />
                  </Field>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Apt or unit" htmlFor="unit" optional>
                      <input id="unit" value={v.unit} onChange={(e) => set("unit", e.target.value)} className={input} />
                    </Field>
                    <Field label="ZIP code" htmlFor="zip">
                      <input
                        id="zip"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={5}
                        value={v.zip}
                        onChange={(e) => set("zip", e.target.value.replace(/\D/g, ""))}
                        aria-describedby="zip-hint"
                        className={input}
                      />
                    </Field>
                  </div>
                  <p id="zip-hint" aria-live="polite" className="min-h-6 text-[15px]">
                    {place ? (
                      <span className="inline-flex items-center gap-2 font-medium text-green">
                        <Check className="size-4" />
                        {placeLabel(place)}
                      </span>
                    ) : zipDone ? (
                      <span className="text-red">Clause only covers San Francisco and New York City for now.</span>
                    ) : null}
                  </p>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-7">
                  <Field label="What's happening?" htmlFor="details">
                    <textarea
                      id="details"
                      rows={4}
                      value={v.details}
                      onChange={(e) => set("details", e.target.value)}
                      placeholder="For example: The heat has been off at night since Nov 18. I texted the super twice."
                      className={`${input} resize-y leading-relaxed`}
                    />
                  </Field>
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold">Have you told your landlord?</legend>
                    <Segmented
                      name="contacted"
                      value={v.contacted}
                      onChange={(x) => set("contacted", x as LandlordContact)}
                      options={[
                        ["not-yet", "Not yet"],
                        ["verbally", "Verbally"],
                        ["in-writing", "In writing"],
                      ]}
                    />
                  </fieldset>
                  <div className="max-w-56">
                    <Field label="When did it start?" htmlFor="startedOn" optional>
                      <input id="startedOn" type="date" value={v.startedOn} onChange={(e) => set("startedOn", e.target.value)} className={input} />
                    </Field>
                  </div>
                </div>
              )}

              {step === 3 && <Questions value={v.questions} onChange={(q) => set("questions", q)} />}

              {step === 4 && (
                <div className="space-y-4">
                  <Dropzone
                    title="Your lease"
                    hint="A PDF or photos of each page"
                    accept={DOC_TYPES}
                    files={v.files}
                    onChange={(f) => set("files", f)}
                  />
                  <Dropzone
                    title="Photos of the problem"
                    hint="Mold, leaks, damage, a thermometer reading"
                    accept={PHOTO_TYPES}
                    files={v.photos}
                    onChange={(f) => set("photos", f)}
                  />
                  <FactsForm facts={v.facts} onChange={(f) => set("facts", f)} />
                </div>
              )}
            </div>

            {tried && problems.length > 0 && (
              <ul role="alert" className="mt-6 space-y-1 text-[15px] text-red">
                {problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {DEMO && step === last && (
              <p className="mt-6 rounded-lg bg-hl-soft px-4 py-3 text-[15px]">
                This is the demo site, so you&rsquo;ll see a sample answer for your city. Nothing you entered is sent anywhere.
              </p>
            )}
            {error && step === last && (
              <p role="alert" className="mt-6 rounded-lg bg-red-soft px-4 py-3 text-[15px] text-red">
                {error}
              </p>
            )}

            <div className="mt-10 flex items-center justify-between gap-4 border-t border-rule pt-6">
              {step > 0 ? (
                <button type="button" onClick={() => setStep(step - 1)} className="text-[15px] font-medium text-ink-2 hover:text-ink">
                  Back
                </button>
              ) : (
                <span />
              )}
              <Button type="submit" className="px-7 py-3 text-base">
                {step < last ? (step === 3 && v.questions.length === 0 ? "Skip" : "Continue") : DEMO ? "See a sample answer" : "Get my answer"}
              </Button>
            </div>
            {step === last && (
              <p className="mt-4 text-right text-sm text-ink-3">
                By continuing, you agree to the{" "}
                <Link href="/terms/" className="underline underline-offset-2 hover:text-ink">
                  Terms of Use
                </Link>{" "}
                and{" "}
                <Link href="/privacy/" className="underline underline-offset-2 hover:text-ink">
                  Privacy Policy
                </Link>
                .
              </p>
            )}
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function StepIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-pen text-white">
      <Icon className="size-5" strokeWidth={2} />
    </span>
  );
}

function IssueIcon({ id, on }: { id: IssueId; on: boolean }) {
  const Icon = ISSUE_ICON[id];
  return (
    <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors ${on ? "bg-white/15 text-hl" : "bg-pen-soft text-pen"}`}>
      <Icon className="size-[18px]" strokeWidth={1.9} />
    </span>
  );
}

const input =
  "w-full rounded-lg bg-paper px-3.5 py-2.5 text-[16px] text-ink ring-1 ring-rule placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-pen";

function Progress({ step, onJump }: { step: number; onJump: (i: number) => void }) {
  return (
    <nav aria-label="Progress">
      <p className="text-sm text-ink-2">
        Step {step + 1} of {STEPS.length}
      </p>
      <ol className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${STEPS.length}, 1fr)` }}>
        {STEPS.map((s, i) => (
          <li key={s.short}>
            <button
              type="button"
              disabled={i >= step}
              onClick={() => onJump(i)}
              aria-current={i === step ? "step" : undefined}
              aria-label={`${s.short}${i < step ? ", done, go back" : ""}`}
              className="group w-full text-left disabled:cursor-default"
            >
              <span className={`block h-1.5 rounded-full transition-colors duration-300 ${i <= step ? "bg-pen" : "bg-rule"}`} />
              <span
                className={`mt-2 hidden text-sm sm:block ${
                  i === step ? "font-semibold text-ink" : i < step ? "text-ink-2 group-hover:text-ink" : "text-ink-3"
                }`}
              >
                {s.short}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Segmented({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-rule">
      {options.map(([id, label]) => (
        <label key={id} className="cursor-pointer">
          <input type="radio" name={name} className="peer sr-only" checked={value === id} onChange={() => onChange(id)} />
          <span className="block rounded-full px-4 py-1.5 text-sm transition-colors peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-pen">
            {label}
          </span>
        </label>
      ))}
    </div>
  );
}

function Questions({ value, onChange }: { value: string[]; onChange: (q: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const toggle = (q: string) => onChange(value.includes(q) ? value.filter((x) => x !== q) : [...value, q].slice(0, 5));
  const add = () => {
    const q = draft.trim();
    if (q.length < 4 || value.includes(q)) return;
    onChange([...value, q].slice(0, 5));
    setDraft("");
  };
  const custom = value.filter((q) => !SUGGESTED_QUESTIONS.includes(q));

  return (
    <div>
      <p className="mb-3 text-sm font-semibold">Common questions</p>
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((q) => {
          const on = value.includes(q);
          return (
            <button
              key={q}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(q)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-left text-[15px] ring-1 transition-colors ${
                on ? "bg-ink text-white ring-ink" : "bg-paper ring-rule hover:ring-ink-3"
              }`}
            >
              {on ? <Check className="size-3.5" /> : <span aria-hidden className="text-ink-3">+</span>}
              {q}
            </button>
          );
        })}
      </div>

      <label htmlFor="own-q" className="mb-1.5 mt-8 block text-sm font-semibold">
        Ask your own
      </label>
      <div className="flex gap-2">
        <input
          id="own-q"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="e.g. Can they keep my deposit?"
          className={input}
        />
        <Button type="button" variant="quiet" onClick={add} disabled={draft.trim().length < 4}>
          Add
        </Button>
      </div>
      {custom.length > 0 && (
        <ul className="mt-3 space-y-2">
          {custom.map((q) => (
            <li key={q} className="flex items-center justify-between gap-3 rounded-xl bg-paper px-4 py-2.5 text-[15px] ring-1 ring-rule">
              <span>{q}</span>
              <button type="button" onClick={() => toggle(q)} className="text-sm font-medium text-ink-2 hover:text-red" aria-label={`Remove: ${q}`}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-ink-3">{value.length ? `${value.length} of 5 questions added.` : "You can add up to 5."}</p>
    </div>
  );
}

function FactsForm({ facts, onChange }: { facts: LeaseFacts; onChange: (f: LeaseFacts) => void }) {
  const set = <K extends keyof LeaseFacts>(k: K, val: LeaseFacts[K]) => onChange({ ...facts, [k]: val });
  const filled = Object.values(facts).filter(Boolean).length;
  return (
    <details className="group rounded-xl bg-paper ring-1 ring-rule">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-[15px] font-semibold">Lease details</span>
          <span className="block text-sm text-ink-3">
            {filled ? `${filled} added` : "Optional. Rent, dates, deposit. Fill in what you know, or we'll read them from your lease."}
          </span>
        </span>
        <svg viewBox="0 0 16 16" aria-hidden className="size-4 shrink-0 text-ink-3 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="grid gap-4 border-t border-rule px-4 pb-5 pt-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="f-tenant">
          <input id="f-tenant" autoComplete="name" value={facts.tenantName ?? ""} onChange={(e) => set("tenantName", e.target.value)} className={input} />
        </Field>
        <Field label="Landlord or manager" htmlFor="f-landlord">
          <input id="f-landlord" value={facts.landlord ?? ""} onChange={(e) => set("landlord", e.target.value)} className={input} />
        </Field>
        <Field label="Lease start" htmlFor="f-start">
          <input id="f-start" type="date" value={facts.leaseStart ?? ""} onChange={(e) => set("leaseStart", e.target.value)} className={input} />
        </Field>
        <div>
          <Field label="Lease end" htmlFor="f-end">
            <input
              id="f-end"
              type="date"
              disabled={facts.monthToMonth}
              value={facts.monthToMonth ? "" : facts.leaseEnd ?? ""}
              onChange={(e) => set("leaseEnd", e.target.value)}
              className={`${input} disabled:opacity-50`}
            />
          </Field>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-ink-2">
            <input type="checkbox" checked={!!facts.monthToMonth} onChange={(e) => set("monthToMonth", e.target.checked)} className="size-4 accent-pen" />
            Month-to-month or ongoing
          </label>
        </div>
        <Field label="Rent when you moved in" htmlFor="f-rent0">
          <input id="f-rent0" inputMode="decimal" placeholder="$" value={facts.rentStart ?? ""} onChange={(e) => set("rentStart", e.target.value)} className={input} />
        </Field>
        <Field label="Rent now" htmlFor="f-rent1">
          <input id="f-rent1" inputMode="decimal" placeholder="$" value={facts.rentNow ?? ""} onChange={(e) => set("rentNow", e.target.value)} className={input} />
        </Field>
        <Field label="Security deposit" htmlFor="f-dep">
          <input id="f-dep" inputMode="decimal" placeholder="$" value={facts.deposit ?? ""} onChange={(e) => set("deposit", e.target.value)} className={input} />
        </Field>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Are you on the original lease?</legend>
          <Segmented
            name="original"
            value={facts.originalTenant ?? ""}
            onChange={(x) => set("originalTenant", x as LeaseFacts["originalTenant"])}
            options={[
              ["yes", "Yes"],
              ["no", "No"],
              ["unsure", "Not sure"],
            ]}
          />
        </fieldset>
      </div>
    </details>
  );
}

function Field({ label, htmlFor, optional, children }: { label: string; htmlFor: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-3">Optional</span>}
      </label>
      {children}
    </div>
  );
}

function Dropzone({
  title,
  hint,
  accept,
  files,
  onChange,
}: {
  title: string;
  hint: string;
  accept: string;
  files: File[];
  onChange: (f: File[]) => void;
}) {
  const [over, setOver] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!accept.split(",").includes(f.type)) continue;
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    onChange(next.slice(0, 6));
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        add(e.dataTransfer.files);
      }}
      className={`rounded-xl border-2 border-dashed transition-colors ${over ? "border-pen bg-pen-soft" : files.length ? "border-transparent bg-paper ring-1 ring-rule" : "border-rule bg-paper"}`}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3.5">
        <span>
          <span className="flex items-center gap-2 text-[15px] font-semibold">
            {files.length > 0 && <Check className="size-4 text-green" />}
            {title}
          </span>
          <span className="block text-sm text-ink-3">{files.length ? `${files.length} file${files.length === 1 ? "" : "s"} added` : `${hint}. Drag here or choose.`}</span>
        </span>
        <Button type="button" variant="quiet" className="shrink-0 px-4 py-2 text-sm" onClick={() => ref.current?.click()}>
          {files.length ? "Add more" : "Choose"}
        </Button>
        <input ref={ref} type="file" multiple accept={accept} className="sr-only" aria-label={`Upload ${title.toLowerCase()}`} onChange={(e) => add(e.target.files)} />
      </div>
      {files.length > 0 && (
        <ul className="divide-y divide-rule border-t border-rule">
          {files.map((f, i) => (
            <li key={f.name + f.size} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
              <span className="truncate">{f.name}</span>
              <button
                type="button"
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="shrink-0 font-medium text-ink-2 hover:text-red"
                aria-label={`Remove ${f.name}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
