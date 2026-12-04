"use client";

import { useMemo, useRef, useState } from "react";
import { ISSUES, placeLabel, resolvePlace } from "@/lib/places";
import type { IssueId, LandlordContact } from "@/lib/types";
import { Button, Header } from "./ui";
import { LeaseSheet } from "./LeaseSheet";

export interface IntakeValues {
  zip: string;
  address: string;
  unit: string;
  issue: IssueId | "";
  details: string;
  startedOn: string;
  contacted: LandlordContact;
  files: File[];
}

const EMPTY: IntakeValues = {
  zip: "",
  address: "",
  unit: "",
  issue: "",
  details: "",
  startedOn: "",
  contacted: "not-yet",
  files: [],
};

const ACCEPT = "application/pdf,image/jpeg,image/png,image/webp";

export function Intake({
  onSubmit,
  onSample,
  error,
}: {
  onSubmit: (v: IntakeValues) => void;
  onSample: (which: "nyc" | "sf") => void;
  error?: string;
}) {
  const [v, setV] = useState<IntakeValues>(EMPTY);
  const [touched, setTouched] = useState(false);
  const formRef = useRef<HTMLElement>(null);
  const set = <K extends keyof IntakeValues>(k: K, val: IntakeValues[K]) => setV((p) => ({ ...p, [k]: val }));

  const zipDone = /^\d{5}$/.test(v.zip);
  const place = useMemo(() => (zipDone ? resolvePlace(v.zip) : null), [v.zip, zipDone]);

  const missing = [
    !place && "a San Francisco or NYC ZIP code",
    !v.address.trim() && "your street address",
    !v.issue && "what's going on",
    v.details.trim().length < 10 && "a few words about the problem",
  ].filter(Boolean) as string[];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (missing.length) return;
    onSubmit(v);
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
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-ink-2">
            Upload your lease and describe the problem. Clause checks it against current San Francisco or New York City
            law, looks up your building&rsquo;s record, and lays out what you can do next.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}>Check my lease</Button>
            <Button variant="quiet" onClick={() => onSample("sf")}>
              See a sample case
            </Button>
          </div>
          <p className="mt-6 text-sm text-ink-3">For renters in San Francisco and New York City.</p>
        </div>
        <LeaseSheet />
      </section>

      {/* Form */}
      <section ref={formRef} className="scroll-mt-6 border-t border-rule bg-paper/60">
        <form onSubmit={submit} noValidate className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
          <h2 className="text-3xl font-bold tracking-[-0.02em]">Tell us what&rsquo;s going on</h2>
          <p className="mt-2 text-ink-2">Takes about two minutes. The lease is optional, but it makes the brief much more specific.</p>

          <ol className="mt-10 space-y-12">
            {/* 1 */}
            <FormStep n={1} title="Where you live">
              <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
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
                <Field label="Apt or unit" htmlFor="unit" optional>
                  <input id="unit" value={v.unit} onChange={(e) => set("unit", e.target.value)} className={input} />
                </Field>
              </div>
              <div className="mt-4 grid items-end gap-4 sm:grid-cols-[10rem_1fr]">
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
                <p id="zip-hint" aria-live="polite" className="pb-3 text-sm">
                  {place ? (
                    <span className="font-medium text-green">
                      {placeLabel(place)}. We&rsquo;ll use {place.city === "sf" ? "SF and California" : "NYC and New York State"} law.
                    </span>
                  ) : zipDone ? (
                    <span className="text-red">Clause covers San Francisco and New York City for now.</span>
                  ) : (
                    <span className="text-ink-3">Your ZIP tells us which local laws apply.</span>
                  )}
                </p>
              </div>
            </FormStep>

            {/* 2 */}
            <FormStep n={2} title="What’s the problem?">
              <fieldset>
                <legend className="sr-only">Type of problem</legend>
                <div className="flex flex-wrap gap-2">
                  {ISSUES.map((i) => (
                    <label key={i.id} className="cursor-pointer">
                      <input
                        type="radio"
                        name="issue"
                        value={i.id}
                        checked={v.issue === i.id}
                        onChange={() => set("issue", i.id)}
                        className="peer sr-only"
                      />
                      <span className="inline-block rounded-full bg-paper px-4 py-2 text-[15px] ring-1 ring-rule transition-colors peer-checked:bg-ink peer-checked:text-white peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pen hover:ring-ink-3">
                        {i.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label="Describe it in your own words" htmlFor="details" className="mt-6">
                <textarea
                  id="details"
                  rows={4}
                  value={v.details}
                  onChange={(e) => set("details", e.target.value)}
                  placeholder="What's happening, since when, and what your landlord has said."
                  className={`${input} resize-y leading-relaxed`}
                />
              </Field>
              <div className="mt-4 grid gap-4 sm:grid-cols-[12rem_1fr]">
                <Field label="When did it start?" htmlFor="startedOn" optional>
                  <input id="startedOn" type="date" value={v.startedOn} onChange={(e) => set("startedOn", e.target.value)} className={input} />
                </Field>
                <fieldset>
                  <legend className="mb-1.5 text-sm font-semibold">Have you told your landlord?</legend>
                  <div className="inline-flex rounded-full bg-paper p-1 ring-1 ring-rule">
                    {(
                      [
                        ["not-yet", "Not yet"],
                        ["verbally", "Verbally"],
                        ["in-writing", "In writing"],
                      ] as const
                    ).map(([id, label]) => (
                      <label key={id} className="cursor-pointer">
                        <input
                          type="radio"
                          name="contacted"
                          className="peer sr-only"
                          checked={v.contacted === id}
                          onChange={() => set("contacted", id)}
                        />
                        <span className="block rounded-full px-4 py-1.5 text-sm transition-colors peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-pen">
                          {label}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </FormStep>

            {/* 3 */}
            <FormStep n={3} title="Your lease" optional>
              <Dropzone files={v.files} onChange={(f) => set("files", f)} />
            </FormStep>
          </ol>

          <div className="mt-12 border-t border-rule pt-8">
            {touched && missing.length > 0 && (
              <p role="alert" className="mb-4 text-[15px] text-red">
                Add {missing.join(", ").replace(/, ([^,]*)$/, " and $1")} to continue.
              </p>
            )}
            {error && (
              <p role="alert" className="mb-4 rounded-lg bg-red-soft px-4 py-3 text-[15px] text-red">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button type="submit" className="px-7 py-3 text-base">
                Check my rights
              </Button>
              <p className="max-w-sm text-sm text-ink-3">
                Your files are read once to write your brief. They aren&rsquo;t saved.
              </p>
            </div>
          </div>
        </form>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-ink-3 sm:px-8">
        Clause gives legal information, not legal advice. For advice about your situation, talk to a tenant lawyer or a
        free tenant counseling group.
      </footer>
    </div>
  );
}

const input =
  "w-full rounded-lg bg-paper px-3.5 py-2.5 text-[16px] text-ink ring-1 ring-rule placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-pen";

function FormStep({ n, title, optional, children }: { n: number; title: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[1.75rem_1fr] gap-3 sm:grid-cols-[2.5rem_1fr] sm:gap-4">
      <span aria-hidden className="font-serif text-2xl leading-none text-pen">
        {n}
      </span>
      <div>
        <h3 className="mb-4 text-lg font-semibold">
          {title}
          {optional && <span className="ml-2 text-sm font-normal text-ink-3">Optional</span>}
        </h3>
        {children}
      </div>
    </li>
  );
}

function Field({
  label,
  htmlFor,
  optional,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-3">Optional</span>}
      </label>
      {children}
    </div>
  );
}

function Dropzone({ files, onChange }: { files: File[]; onChange: (f: File[]) => void }) {
  const [over, setOver] = useState(false);
  const ref = useRef<HTMLInputElement>(null);

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!ACCEPT.split(",").includes(f.type)) continue;
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    onChange(next.slice(0, 6));
  };

  return (
    <div>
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
        className={`flex flex-col items-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
          over ? "border-pen bg-pen-soft" : "border-rule bg-paper"
        }`}
      >
        <p className="font-semibold">Drop your lease here</p>
        <p className="mt-1 text-sm text-ink-2">
          A PDF, or photos of each page. Notices from your landlord help too.
        </p>
        <Button type="button" variant="quiet" className="mt-4" onClick={() => ref.current?.click()}>
          Choose files
        </Button>
        <input ref={ref} type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => add(e.target.files)} />
      </div>
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-rule rounded-xl bg-paper ring-1 ring-rule">
          {files.map((f, i) => (
            <li key={f.name + f.size} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[15px]">
              <span className="truncate">{f.name}</span>
              <span className="flex shrink-0 items-center gap-4 text-sm text-ink-3">
                {(f.size / 1024 / 1024).toFixed(1)} MB
                <button
                  type="button"
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                  className="font-medium text-ink-2 hover:text-red"
                  aria-label={`Remove ${f.name}`}
                >
                  Remove
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
