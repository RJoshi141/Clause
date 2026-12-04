"use client";

import { useState } from "react";
import { issueLabel, placeLabel } from "@/lib/places";
import type { Result, Strength } from "@/lib/types";
import { Button, Check, ExtLink, Header } from "./ui";

const STRENGTH: Record<Strength, { label: string; dot: string }> = {
  clear: { label: "Clear right", dot: "bg-green" },
  likely: { label: "Likely applies", dot: "bg-pen" },
  depends: { label: "Depends on details", dot: "ring-[1.5px] ring-inset ring-ink-3" },
};

const KIND = { record: "City record", review: "Tenant review, anecdotal", news: "News" } as const;

export function Brief({ result, onReset }: { result: Result; onReset: () => void }) {
  const { brief, place, intake, caseFile, records } = result;
  const [copied, setCopied] = useState<"brief" | "letter" | null>(null);

  const flagged = new Set(brief.leaseFlags.map((f) => f.clause.toLowerCase()));
  const otherClauses = caseFile.clauses.filter((c) => !flagged.has(c.title.toLowerCase()));
  const hasLease = caseFile.hasLease && (brief.leaseFlags.length > 0 || caseFile.clauses.length > 0);

  const sections = [
    { id: "rights", label: "Your rights", show: brief.rights.length > 0 },
    { id: "lease", label: "Your lease, marked up", show: hasLease },
    { id: "building", label: "Your building", show: true },
    { id: "steps", label: "Next steps", show: brief.steps.length > 0 },
    { id: "options", label: "If it goes further", show: brief.options.length > 0 },
    { id: "letter", label: "Letter to your landlord", show: !!brief.letter },
    { id: "help", label: "Who can help", show: brief.contacts.length > 0 },
  ].filter((s) => s.show);

  const checked = new Date(result.checkedAt).toLocaleDateString("en-US", { dateStyle: "medium" });

  async function copy(kind: "brief" | "letter") {
    const text = kind === "letter" ? brief.letter : briefAsText(result);
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1800);
  }

  return (
    <div>
      <Header>
        <Button variant="quiet" onClick={() => copy("brief")}>
          {copied === "brief" ? <><Check className="size-4 text-green" /> Copied</> : "Copy brief"}
        </Button>
        <span className="hidden sm:block">
          <Button variant="quiet" onClick={() => window.print()}>
            Save as PDF
          </Button>
        </span>
        <Button onClick={onReset}>New case</Button>
      </Header>

      <main className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        {/* Top of the brief */}
        <section className="max-w-3xl pb-12 pt-8">
          {result.sample && (
            <p className="mb-5 inline-block rounded-full bg-hl-soft px-3 py-1 text-sm font-medium text-ink">
              Sample case. The tenant and building are invented; the law is real.
            </p>
          )}
          <p className="text-ink-2">
            {intake.address}
            {intake.unit ? `, ${intake.unit}` : ""}, {placeLabel(place)}
          </p>
          <p className="mt-0.5 text-sm text-ink-3">
            {issueLabel(intake.issue)}. Checked against {place.city === "sf" ? "San Francisco and California" : "New York City and New York State"} law on {checked}.
          </p>
          <h1 className="mt-6 text-[2.1rem] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[2.75rem]">{brief.headline}</h1>
          <p className="mt-5 max-w-[42rem] text-lg leading-relaxed text-ink-2">{brief.summary}</p>
        </section>

        <div className="grid gap-12 border-t border-rule pt-12 lg:grid-cols-[13rem_1fr]">
          <nav aria-label="Sections" className="no-print hidden lg:block">
            <ul className="sticky top-8 space-y-2.5 text-[15px]">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-ink-2 hover:text-ink">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 max-w-3xl space-y-20">
            {/* Rights */}
            {brief.rights.length > 0 && (
              <Section id="rights" title="Your rights">
                <ul className="divide-y divide-rule">
                  {brief.rights.map((r, i) => (
                    <li key={i} className="py-6 first:pt-0">
                      <p className="flex items-center gap-2 text-sm text-ink-2">
                        <span aria-hidden className={`size-2.5 rounded-full ${STRENGTH[r.strength]?.dot ?? ""}`} />
                        {STRENGTH[r.strength]?.label ?? r.strength}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold tracking-[-0.01em]">{r.title}</h3>
                      <p className="mt-2 leading-relaxed">{r.plain}</p>
                      <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                        <span className="font-medium text-ink">For you: </span>
                        {r.why}
                      </p>
                      <p className="mt-3 text-[15px]">
                        <ExtLink href={r.citation?.url}>{r.citation?.label}</ExtLink>
                      </p>
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {/* Lease */}
            {hasLease && (
              <Section id="lease" title="Your lease, marked up">
                <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                  {(
                    [
                      ["Rent", caseFile.rent],
                      ["Deposit", caseFile.deposit],
                      ["Term", caseFile.leaseType],
                      ["Landlord", caseFile.landlord],
                    ] as const
                  )
                    .filter(([, val]) => val)
                    .map(([k, val]) => (
                      <div key={k}>
                        <dt className="text-sm text-ink-3">{k}</dt>
                        <dd className="mt-0.5 font-medium">{val}</dd>
                      </div>
                    ))}
                </dl>

                <div className="print-plain rounded-[3px] bg-paper p-6 shadow-[0_1px_0_#c9cfca,0_18px_40px_-20px_rgba(21,32,43,.28)] sm:p-8">
                  {brief.leaseFlags.length === 0 && (
                    <p className="text-ink-2">Nothing in the clauses we read conflicts with local law.</p>
                  )}
                  <div className="space-y-8">
                    {brief.leaseFlags.map((f, i) => (
                      <div key={i} className="grid gap-x-8 gap-y-3 sm:grid-cols-[1fr_15rem]">
                        <p className="font-serif text-[15.5px] leading-[1.8]">
                          <span className="font-medium">{f.clause}.</span>{" "}
                          <span className="hl hl-red">{f.quote}</span>
                        </p>
                        <div className="pen-note self-start pl-3 text-[14px] leading-snug">
                          <p>{f.problem}</p>
                          {f.citation && (
                            <p className="mt-1.5">
                              <ExtLink href={f.citation.url} className="text-pen">
                                {f.citation.label}
                              </ExtLink>
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {otherClauses.length > 0 && (
                  <details className="group mt-6">
                    <summary className="cursor-pointer text-[15px] font-medium text-ink-2 hover:text-ink">
                      Other clauses we read ({otherClauses.length})
                    </summary>
                    <ul className="mt-4 space-y-4">
                      {otherClauses.map((c, i) => (
                        <li key={i} className="border-l-2 border-rule pl-4">
                          <p className="font-medium">{c.title}</p>
                          <p className="mt-1 font-serif text-[15px] leading-relaxed text-ink-2">&ldquo;{c.quote}&rdquo;</p>
                          <p className="mt-1 text-sm text-ink-2">{c.note}</p>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </Section>
            )}

            {/* Building */}
            <Section id="building" title="Your building">
              <p className="leading-relaxed">{brief.building.summary || "We didn't find much public information about this building."}</p>

              {records.length > 0 && (
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  {records.map((r, i) => (
                    <div key={i}>
                      <p className="text-[2.4rem] font-bold leading-none tracking-[-0.03em] tabular-nums">
                        {r.total}
                        {r.open !== undefined && r.open > 0 && (
                          <span className="ml-2 text-base font-semibold tracking-normal text-red">{r.open} open</span>
                        )}
                      </p>
                      <p className="mt-2 text-[15px] font-medium">{r.source}</p>
                      {r.lines.length > 0 && (
                        <ul className="mt-2 space-y-1 text-sm text-ink-2">
                          {r.lines.slice(0, 4).map((l, j) => (
                            <li key={j}>{l}</li>
                          ))}
                        </ul>
                      )}
                      <p className="mt-2 text-sm">
                        <ExtLink href={r.sourceUrl}>View the data</ExtLink>
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {brief.building.signals.length > 0 && (
                <ul className="mt-8 divide-y divide-rule border-y border-rule">
                  {brief.building.signals.map((s, i) => (
                    <li key={i} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                      <span className="text-sm text-ink-3">{KIND[s.kind] ?? s.kind}</span>
                      <div>
                        <p className="font-medium">{s.url ? <ExtLink href={s.url} className="text-ink">{s.label}</ExtLink> : s.label}</p>
                        <p className="mt-0.5 text-[15px] text-ink-2">{s.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Section>

            {/* Steps */}
            {brief.steps.length > 0 && (
              <Section id="steps" title="Next steps">
                <ol className="space-y-1">
                  {brief.steps.map((s, i) => (
                    <StepItem key={i} n={i + 1} title={s.title} detail={s.detail} when={s.when} />
                  ))}
                </ol>
              </Section>
            )}

            {/* Options */}
            {brief.options.length > 0 && (
              <Section
                id="options"
                title="If it goes further"
                intro="Formal routes, if talking to your landlord doesn't fix it. You don't need a lawyer for most of these."
              >
                <div className="grid gap-px overflow-hidden rounded-xl bg-rule ring-1 ring-rule sm:grid-cols-2">
                  {brief.options.map((o, i) => (
                    <div key={i} className={`bg-paper p-6 ${i === brief.options.length - 1 && i % 2 === 0 ? "sm:col-span-2" : ""}`}>
                      <h3 className="text-lg font-semibold">{o.url ? <ExtLink href={o.url} className="text-ink">{o.name}</ExtLink> : o.name}</h3>
                      <dl className="mt-3 space-y-2.5 text-[15px] leading-snug">
                        <div>
                          <dt className="text-ink-3">When it fits</dt>
                          <dd>{o.when}</dd>
                        </div>
                        <div>
                          <dt className="text-ink-3">What it can get you</dt>
                          <dd>{o.outcome}</dd>
                        </div>
                        <div>
                          <dt className="text-ink-3">What it takes</dt>
                          <dd>{o.effort}</dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Letter */}
            {brief.letter && (
              <Section id="letter" title="Letter to your landlord" intro="Fill in the bracketed parts, then send it by email and keep a copy.">
                <div className="print-plain relative rounded-[3px] bg-paper p-6 shadow-[0_1px_0_#c9cfca,0_18px_40px_-20px_rgba(21,32,43,.28)] sm:p-10">
                  <Button variant="quiet" onClick={() => copy("letter")} className="no-print absolute right-4 top-4 px-4 py-1.5 text-sm">
                    {copied === "letter" ? <><Check className="size-4 text-green" /> Copied</> : "Copy letter"}
                  </Button>
                  <pre className="whitespace-pre-wrap font-serif text-[15.5px] leading-[1.75] text-ink">
                    {brief.letter.split(/(\[[^\]]+\])/g).map((part, i) =>
                      part.startsWith("[") ? (
                        <span key={i} className="rounded bg-pen-soft px-1 text-pen">
                          {part}
                        </span>
                      ) : (
                        part
                      ),
                    )}
                  </pre>
                </div>
              </Section>
            )}

            {/* Help */}
            {brief.contacts.length > 0 && (
              <Section id="help" title="Who can help">
                <ul className="grid gap-6 sm:grid-cols-2">
                  {brief.contacts.map((c, i) => (
                    <li key={i}>
                      <p className="font-semibold">{c.url ? <ExtLink href={c.url} className="text-ink">{c.name}</ExtLink> : c.name}</p>
                      <p className="mt-0.5 text-[15px] text-ink-2">{c.helpsWith}</p>
                      {c.phone && (
                        <p className="mt-1 text-[15px]">
                          <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="font-medium text-pen">
                            Call {c.phone}
                          </a>
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {/* Sources */}
            <section className="border-t border-rule pt-8 text-sm text-ink-2">
              {brief.sources.length > 0 && (
                <>
                  <h2 className="font-semibold text-ink">Sources</h2>
                  <ul className="mt-3 space-y-1.5">
                    {brief.sources.map((s, i) => (
                      <li key={i}>
                        <ExtLink href={s.url}>{s.title}</ExtLink>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="mt-6 max-w-2xl">
                This is legal information, not legal advice. Laws change and details matter. Before going to court, talk to a
                tenant lawyer or one of the free groups above.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-8">
      <h2 id={`${id}-h`} className="text-2xl font-bold tracking-[-0.02em]">
        {title}
      </h2>
      {intro && <p className="mt-2 text-ink-2">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function StepItem({ n, title, detail, when }: { n: number; title: string; detail: string; when?: string }) {
  const [done, setDone] = useState(false);
  return (
    <li>
      <label className="flex cursor-pointer gap-4 rounded-xl p-3 -mx-3 hover:bg-paper/70">
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} className="peer sr-only" />
        <span
          aria-hidden
          className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ring-1 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-pen ${
            done ? "bg-green text-white ring-green" : "bg-paper text-ink ring-rule"
          }`}
        >
          {done ? <Check className="size-3.5" /> : n}
        </span>
        <span className={done ? "text-ink-3" : ""}>
          <span className="flex flex-wrap items-baseline gap-x-3">
            <span className={`font-semibold ${done ? "line-through" : ""}`}>{title}</span>
            {when && <span className="text-sm text-pen">{when}</span>}
          </span>
          <span className="mt-0.5 block text-[15px] leading-relaxed text-ink-2">{detail}</span>
        </span>
      </label>
    </li>
  );
}

function briefAsText(r: Result): string {
  const b = r.brief;
  const lines = [
    `${b.headline}`,
    `${r.intake.address}, ${placeLabel(r.place)}`,
    "",
    b.summary,
    "",
    "YOUR RIGHTS",
    ...b.rights.map((x) => `- ${x.title}: ${x.plain} (${x.citation?.label}${x.citation?.url ? `, ${x.citation.url}` : ""})`),
    "",
    "NEXT STEPS",
    ...b.steps.map((s, i) => `${i + 1}. ${s.title}${s.when ? ` (${s.when})` : ""}: ${s.detail}`),
  ];
  if (b.leaseFlags.length) {
    lines.push("", "LEASE CLAUSES TO QUESTION", ...b.leaseFlags.map((f) => `- ${f.clause}: ${f.problem}`));
  }
  if (b.contacts.length) {
    lines.push("", "WHO CAN HELP", ...b.contacts.map((c) => `- ${c.name}: ${c.helpsWith}${c.phone ? `, ${c.phone}` : ""}${c.url ? `, ${c.url}` : ""}`));
  }
  lines.push("", "Legal information, not legal advice.");
  return lines.join("\n");
}
