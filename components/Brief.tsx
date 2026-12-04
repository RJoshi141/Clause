"use client";

import { useMemo, useRef, useState } from "react";
import { glossaryFor } from "@/lib/glossary";
import { CITY_LINKS, issueLabel, placeLabel } from "@/lib/places";
import type { Answer, Result, Strength } from "@/lib/types";
import { Explain, GlossaryProvider } from "./Term";
import { Button, Check, ExtLink, Footer, Header } from "./ui";
import { IconHeading, SECTION_ICON } from "./icons";
import { DEMO } from "@/lib/replay";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

const STRENGTH: Record<Strength, { label: string; dot: string }> = {
  clear: { label: "Clear right", dot: "bg-green" },
  likely: { label: "Likely applies", dot: "bg-pen" },
  depends: { label: "Depends on details", dot: "ring-[1.5px] ring-inset ring-ink-3" },
};

const VERDICT: Record<Answer["verdict"], { label: string; cls: string }> = {
  yes: { label: "Yes", cls: "bg-green text-white" },
  no: { label: "No", cls: "bg-red text-white" },
  depends: { label: "It depends", cls: "bg-pen-soft text-pen" },
};

const KIND = { record: "City record", review: "Tenant review, anecdotal", news: "News" } as const;

type TabId = "rights" | "lease" | "building" | "plan" | "help";
type CopyKind = "brief" | "letter" | "complaint";

export function Brief({ result, onReset }: { result: Result; onReset: () => void }) {
  const { brief, place, intake, caseFile } = result;
  const glossary = useMemo(() => glossaryFor(place.city), [place.city]);
  const [tab, setTab] = useState<TabId>("rights");
  const [copied, setCopied] = useState<CopyKind | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const hasLease = (caseFile.hasLease && (brief.leaseFlags.length > 0 || caseFile.clauses.length > 0)) || caseFile.conditions.length > 0;
  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "rights", label: "Your rights", count: brief.rights.length },
    ...(hasLease ? [{ id: "lease" as const, label: "Your lease", count: brief.leaseFlags.length || undefined }] : []),
    { id: "building", label: "Your building" },
    { id: "plan", label: "What to do", count: brief.steps.length },
    { id: "help", label: "Get help" },
  ];
  const first = brief.steps[0];
  const links = CITY_LINKS[place.city];

  function go(id: TabId) {
    setTab(id);
    const top = tabsRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight * 0.7) tabsRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function onTabKey(e: React.KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setTab(tabs[n].id);
    document.getElementById(`tab-${tabs[n].id}`)?.focus();
  }

  async function copy(kind: CopyKind) {
    const text = kind === "letter" ? brief.letter : kind === "complaint" ? brief.complaint : briefAsText(result);
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1800);
  }

  const panel = (id: TabId) => ({
    id: `panel-${id}`,
    role: "tabpanel" as const,
    "aria-labelledby": `tab-${id}`,
    className: `${tab === id ? "block animate-[fadein_.2s_ease-out_both] motion-reduce:animate-none" : "hidden"} print:block print:mb-16`,
  });

  return (
    <GlossaryProvider glossary={glossary}>
      <Header>
        <Button variant="quiet" onClick={() => copy("brief")}>
          {copied === "brief" ? <><Check className="size-4 text-green" /> Copied</> : "Copy"}
        </Button>
        <span className="hidden sm:block">
          <Button variant="quiet" onClick={() => window.print()}>
            Save as PDF
          </Button>
        </span>
        <Button onClick={onReset}>New case</Button>
      </Header>

      <main className="mx-auto max-w-3xl px-5 pb-24 sm:px-8">
        {/* Bottom line */}
        <section className="pb-8 pt-4">
          <div className="flex flex-wrap gap-2 text-sm">
            {result.sample && <span className="rounded-full bg-hl-soft px-3 py-1 font-medium">Sample case</span>}
            <span className="rounded-full bg-paper px-3 py-1 text-ink-2 ring-1 ring-rule">{placeLabel(place)}</span>
            <span className="rounded-full bg-paper px-3 py-1 text-ink-2 ring-1 ring-rule">{issueLabel(intake.issue)}</span>
          </div>
          <h1 className="mt-6 text-[2rem] font-bold leading-[1.1] tracking-[-0.025em] sm:text-[2.6rem]">{brief.headline}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-2">
            <Explain>{brief.summary}</Explain>
          </p>
          {result.sample && (
            <p className="mt-3 text-sm text-ink-3">
              The tenant and building are invented; the law is real.{DEMO ? " Live checks of your own lease run in the full app." : ""}
            </p>
          )}
        </section>

        {/* Answers to their questions */}
        {brief.answers.length > 0 && (
          <section aria-labelledby="asked-h" className="mb-6">
            <IconHeading as="h2" id="asked-h" icon={SECTION_ICON.asked} className="mb-4 text-lg font-bold tracking-[-0.01em]">
              You asked
            </IconHeading>
            <ul className="space-y-3">
              {brief.answers.map((a, i) => (
                <li key={i} className="rounded-2xl bg-paper p-5 ring-1 ring-rule">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-semibold">{a.question}</p>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-semibold ${VERDICT[a.verdict].cls}`}>
                      {VERDICT[a.verdict].label}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-ink-2">
                    <Explain>{a.answer}</Explain>
                  </p>
                  {a.citation?.label && (
                    <p className="mt-2 text-sm">
                      <ExtLink href={a.citation.url}>{a.citation.label}</ExtLink>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Do this first */}
        {first && (
          <section aria-labelledby="first-h" className="rounded-2xl bg-ink p-6 text-white sm:p-7">
            <p id="first-h" className="flex flex-wrap items-baseline justify-between gap-2 text-[15px]">
              <span className="inline-flex items-center gap-2 font-semibold text-hl">
                <SECTION_ICON.first aria-hidden className="size-4" strokeWidth={2.2} />
                Do this first
              </span>
              {first.when && <span className="text-sm text-white/60">{first.when}</span>}
            </p>
            <p className="mt-2 text-xl font-semibold tracking-[-0.01em]">{first.title}</p>
            <p className="mt-1.5 leading-relaxed text-white/75">{first.detail}</p>
            {brief.steps.length > 1 && (
              <button type="button" onClick={() => go("plan")} className="mt-4 text-[15px] font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                See your full plan
              </button>
            )}
          </section>
        )}

        {/* Tabs */}
        <div ref={tabsRef} className="no-print sticky top-0 z-10 -mx-5 mt-10 bg-fog/95 px-5 backdrop-blur sm:-mx-8 sm:px-8">
          <div
            role="tablist"
            aria-label="Your brief"
            className="flex gap-1 overflow-x-auto border-b border-rule pr-8 [mask-image:linear-gradient(to_right,black_85%,transparent)] [scrollbar-width:none] sm:pr-0 sm:[mask-image:none]"
          >
            {tabs.map((t, i) => (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => go(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`-mb-px flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-2 py-3.5 text-[15px] transition-colors ${
                  tab === t.id ? "border-ink font-semibold text-ink" : "border-transparent text-ink-2 hover:text-ink"
                }`}
              >
                <TabIcon id={t.id} active={tab === t.id} />
                {t.label}
                {t.count ? (
                  <span className={`rounded-full px-1.5 text-xs tabular-nums ${tab === t.id ? "bg-ink text-white" : "bg-rule text-ink-2"}`}>{t.count}</span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-8">
          {/* Rights */}
          <div {...panel("rights")}>
            <Intro>Tap a right to see why it applies to you and the law behind it.</Intro>
            <ul className="divide-y divide-rule border-y border-rule">
              {brief.rights.map((r, i) => (
                <RightItem key={i} r={r} defaultOpen={i === 0} />
              ))}
            </ul>
            <p className="mt-5 text-sm text-ink-3">Tap an underlined term for a plain definition.</p>
          </div>

          {/* Lease */}
          {hasLease && (
            <div {...panel("lease")}>
              <LeaseView result={result} />
            </div>
          )}

          {/* Building */}
          <div {...panel("building")}>
            <BuildingView result={result} />
            <section className="mt-10">
              <IconHeading icon={SECTION_ICON.lookup} className="text-lg font-bold tracking-[-0.01em]">
                Look it up yourself
              </IconHeading>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {links.lookup.map((l) => (
                  <ActionLink key={l.url} {...l} />
                ))}
              </ul>
            </section>
          </div>

          {/* Plan */}
          <div {...panel("plan")}>
            <Intro>Work through these in order. Tick them off as you go.</Intro>
            <Checklist steps={brief.steps} />

            <section className="mt-12">
              <IconHeading icon={SECTION_ICON.file} className="text-xl font-bold tracking-[-0.01em]">
                Report it or file
              </IconHeading>
              {brief.complaint && (
                <div className="mt-4 rounded-2xl bg-paper p-5 ring-1 ring-rule">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-semibold">Ready-to-paste complaint</p>
                    <Button variant="quiet" onClick={() => copy("complaint")} className="px-4 py-1.5 text-sm">
                      {copied === "complaint" ? <><Check className="size-4 text-green" /> Copied</> : "Copy"}
                    </Button>
                  </div>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{brief.complaint}</p>
                </div>
              )}
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {links.file.map((l) => (
                  <ActionLink key={l.url} {...l} />
                ))}
              </ul>
            </section>

            {brief.letter && (
              <Fold icon={SECTION_ICON.letter} title="Letter to your landlord" sub="Putting it in writing creates a record.">
                <div className="print-plain relative rounded-[3px] bg-paper p-6 shadow-[0_1px_0_#c9cfca,0_18px_40px_-20px_rgba(21,32,43,.28)] sm:p-8">
                  <Button variant="quiet" onClick={() => copy("letter")} className="no-print absolute right-4 top-4 px-4 py-1.5 text-sm">
                    {copied === "letter" ? <><Check className="size-4 text-green" /> Copied</> : "Copy letter"}
                  </Button>
                  <pre className="whitespace-pre-wrap pt-8 font-serif text-[15px] leading-[1.75] text-ink sm:pt-0">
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
              </Fold>
            )}

            {brief.options.length > 0 && (
              <Fold icon={SECTION_ICON.court} title="If it still isn’t fixed" sub={`${brief.options.length} formal routes. Most don’t need a lawyer.`}>
                <ul className="divide-y divide-rule border-y border-rule">
                  {brief.options.map((o, i) => (
                    <li key={i} className="py-4">
                      <p className="font-semibold">{o.url ? <ExtLink href={o.url} className="text-ink">{o.name}</ExtLink> : o.name}</p>
                      <p className="mt-0.5 text-[15px] text-ink-2">
                        <Explain>{o.when}</Explain>
                      </p>
                      <dl className="mt-3 grid gap-3 text-[15px] leading-snug sm:grid-cols-2">
                        <div>
                          <dt className="text-sm text-ink-3">What it can get you</dt>
                          <dd className="mt-0.5"><Explain>{o.outcome}</Explain></dd>
                        </div>
                        <div>
                          <dt className="text-sm text-ink-3">What it takes</dt>
                          <dd className="mt-0.5"><Explain>{o.effort}</Explain></dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
              </Fold>
            )}
          </div>

          {/* Help */}
          <div {...panel("help")}>
            <Intro>Free tenant counselors can look at your case and tell you which route makes sense.</Intro>
            <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {brief.contacts.map((c, i) => (
                <li key={i}>
                  <p className="font-semibold">{c.url ? <ExtLink href={c.url} className="text-ink">{c.name}</ExtLink> : c.name}</p>
                  <p className="mt-0.5 text-[15px] text-ink-2">
                    <Explain>{c.helpsWith}</Explain>
                  </p>
                  {c.phone && (
                    <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="mt-1 inline-block text-[15px] font-medium text-pen">
                      Call {c.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            {brief.sources.length > 0 && (
              <Fold icon={SECTION_ICON.sources} title="Sources" sub={`${brief.sources.length} official pages and laws`}>
                <ul className="space-y-1.5 text-[15px]">
                  {brief.sources.map((s, i) => (
                    <li key={i}>
                      <ExtLink href={s.url}>{s.title}</ExtLink>
                    </li>
                  ))}
                </ul>
              </Fold>
            )}
          </div>
        </div>

        <p className="mt-16 border-t border-rule pt-6 text-sm text-ink-3">
          Legal information, not legal advice. Checked on{" "}
          {new Date(result.checkedAt).toLocaleDateString("en-US", { dateStyle: "medium" })}. Before going to court, talk to a
          tenant lawyer or a free tenant group. AI-generated answers can be wrong, so check the linked sources.
        </p>
      </main>
      <Footer />
    </GlossaryProvider>
  );
}

function TabIcon({ id, active }: { id: TabId; active: boolean }) {
  const Icon = SECTION_ICON[id];
  return <Icon aria-hidden className={`size-[17px] transition-colors ${active ? "text-pen" : "text-ink-3"}`} strokeWidth={1.9} />;
}

function Intro({ children }: { children: React.ReactNode }) {
  return <p className="mb-6 text-ink-2">{children}</p>;
}

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="mt-1 size-4 shrink-0 text-ink-3 transition-transform group-open:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Fold({ icon: Icon, title, sub, children }: { icon: LucideIcon; title: string; sub: string; children: React.ReactNode }) {
  return (
    <details className="group mt-8 border-t border-rule pt-2">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
        <span className="flex items-start gap-3">
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-pen-soft text-pen">
            <Icon className="size-[18px]" strokeWidth={1.9} />
          </span>
          <span>
            <span className="block text-lg font-bold tracking-[-0.01em]">{title}</span>
            <span className="block text-[15px] text-ink-2">{sub}</span>
          </span>
        </span>
        <Chevron />
      </summary>
      <div className="pb-2">{children}</div>
    </details>
  );
}

function ActionLink({ label, detail, url }: { label: string; detail: string; url: string }) {
  return (
    <li>
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="group flex h-full items-start justify-between gap-3 rounded-2xl bg-paper p-4 ring-1 ring-rule transition-all hover:-translate-y-px hover:shadow-[0_8px_20px_-12px_rgba(43,68,200,.45)] hover:ring-pen"
      >
        <span>
          <span className="block font-semibold text-ink group-hover:text-pen">{label}</span>
          <span className="mt-0.5 block text-sm text-ink-2">{detail}</span>
        </span>
        <ArrowUpRight aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-pen" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </li>
  );
}

function RightItem({ r, defaultOpen }: { r: Result["brief"]["rights"][number]; defaultOpen: boolean }) {
  const s = STRENGTH[r.strength] ?? STRENGTH.depends;
  return (
    <li>
      <details open={defaultOpen} className="group">
        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-sm text-ink-2">
              <span aria-hidden className={`size-2.5 rounded-full ${s.dot}`} />
              {s.label}
            </span>
            <span className="mt-1.5 block text-lg font-semibold tracking-[-0.01em]">{r.title}</span>
          </span>
          <Chevron />
        </summary>
        <div className="pb-6 pr-8">
          <p className="leading-relaxed">
            <Explain>{r.plain}</Explain>
          </p>
          {r.why && (
            <p className="mt-3 border-l-2 border-pen pl-3 text-[15px] leading-relaxed text-ink-2">
              <span className="font-medium text-ink">For you: </span>
              <Explain>{r.why}</Explain>
            </p>
          )}
          {r.citation?.label && (
            <p className="mt-3 text-[15px] text-ink-2">
              The law: <ExtLink href={r.citation.url}>{r.citation.label}</ExtLink>
            </p>
          )}
        </div>
      </details>
    </li>
  );
}

function LeaseView({ result }: { result: Result }) {
  const { brief, caseFile, intake } = result;
  const flagged = new Set(brief.leaseFlags.map((f) => f.clause.toLowerCase()));
  const otherClauses = caseFile.clauses.filter((c) => !flagged.has(c.title.toLowerCase()));
  const f = intake.facts;
  const rentChanged = f.rentStart && f.rentNow && f.rentStart !== f.rentNow;
  const facts = (
    [
      ["Rent", rentChanged ? `${f.rentStart} → ${f.rentNow}` : caseFile.rent || f.rentNow],
      ["Deposit", caseFile.deposit || f.deposit],
      ["Term", caseFile.leaseType || (f.monthToMonth ? "Month-to-month" : undefined)],
      ["Landlord", caseFile.landlord || f.landlord],
    ] as const
  ).filter(([, val]) => val);

  return (
    <>
      {facts.length > 0 && (
        <dl className="mb-8 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
          {facts.map(([k, val]) => (
            <div key={k}>
              <dt className="text-sm text-ink-3">{k}</dt>
              <dd className="mt-0.5 font-medium">{val}</dd>
            </div>
          ))}
        </dl>
      )}

      {caseFile.conditions.length > 0 && (
        <section className="mb-8">
          <IconHeading icon={SECTION_ICON.photos} className="mb-3 text-lg font-bold tracking-[-0.01em]">
            From your photos
          </IconHeading>
          <ul className="space-y-1.5">
            {caseFile.conditions.map((c, i) => (
              <li key={i} className="flex gap-2.5 text-[15px] text-ink-2">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-ink-3" />
                {c}
              </li>
            ))}
          </ul>
        </section>
      )}

      {caseFile.hasLease && (
        <>
          <Intro>We marked the clauses the law limits or overrides. They can&rsquo;t take away your rights.</Intro>
          <div className="print-plain rounded-[3px] bg-paper p-6 shadow-[0_1px_0_#c9cfca,0_18px_40px_-20px_rgba(21,32,43,.28)] sm:p-8">
            {brief.leaseFlags.length === 0 ? (
              <p className="text-ink-2">Nothing in the clauses we read conflicts with local law.</p>
            ) : (
              <div className="space-y-8">
                {brief.leaseFlags.map((fl, i) => (
                  <div key={i} className="grid gap-x-8 gap-y-3 sm:grid-cols-[1fr_14rem]">
                    <p className="font-serif text-[15.5px] leading-[1.8]">
                      <span className="font-medium">{fl.clause}.</span> <span className="hl">{fl.quote}</span>
                    </p>
                    <div className="pen-note self-start pl-3 text-[14px] leading-snug">
                      <p>
                        <Explain>{fl.problem}</Explain>
                      </p>
                      {fl.citation && (
                        <p className="mt-1.5">
                          <ExtLink href={fl.citation.url}>{fl.citation.label}</ExtLink>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {otherClauses.length > 0 && (
            <details className="group mt-6">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-[15px] font-medium text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
                Other clauses we read ({otherClauses.length})
                <Chevron />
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
        </>
      )}
    </>
  );
}

function BuildingView({ result }: { result: Result }) {
  const { brief, records } = result;
  const counts = records.filter((r) => r.kind !== "list");
  const lists = records.filter((r) => r.kind === "list");
  return (
    <>
      <p className="text-lg leading-relaxed">
        <Explain>{brief.building.summary || "We didn't find much public information about this building."}</Explain>
      </p>

      {counts.length > 0 && (
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          {counts.map((r, i) => (
            <div key={i}>
              <p className="text-[2.4rem] font-bold leading-none tracking-[-0.03em] tabular-nums">
                {r.total}
                {r.open !== undefined && r.open > 0 && <span className="ml-2 text-base font-semibold tracking-normal text-red">{r.open} still open</span>}
              </p>
              <p className="mt-2 text-[15px] font-medium">
                <Explain>{r.source}</Explain>
              </p>
              {r.lines.length > 0 && (
                <details className="group mt-2">
                  <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
                    Show recent
                    <Chevron />
                  </summary>
                  <ul className="mt-2 space-y-1 text-sm text-ink-2">
                    {r.lines.slice(0, 5).map((l, j) => (
                      <li key={j}>
                        <Explain>{l}</Explain>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          ))}
        </div>
      )}

      {lists.map((r, i) => (
        <section key={i} className="mt-8 rounded-2xl bg-paper p-5 ring-1 ring-rule">
          <p className="flex items-center gap-2 text-sm text-ink-3">
            <SECTION_ICON.building aria-hidden className="size-4 text-pen" />
            <span>
              Who runs it, from <ExtLink href={r.sourceUrl}>{r.source}</ExtLink>
            </span>
          </p>
          <ul className="mt-2 space-y-1">
            {r.lines.map((l, j) => {
              const [role, ...name] = l.split(": ");
              return (
                <li key={j} className="flex flex-wrap gap-x-2 text-[15px]">
                  <span className="text-ink-2">{role}</span>
                  <span className="font-semibold">{name.join(": ")}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {brief.building.signals.length > 0 && (
        <ul className="mt-8 divide-y divide-rule border-y border-rule">
          {brief.building.signals.map((s, i) => (
            <li key={i} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <span className="text-sm text-ink-3">{KIND[s.kind] ?? s.kind}</span>
              <div>
                <p className="font-medium">{s.url ? <ExtLink href={s.url} className="text-ink">{s.label}</ExtLink> : s.label}</p>
                <p className="mt-0.5 text-[15px] text-ink-2">
                  <Explain>{s.detail}</Explain>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Checklist({ steps }: { steps: Result["brief"]["steps"] }) {
  const [done, setDone] = useState<boolean[]>(() => steps.map(() => false));
  const count = done.filter(Boolean).length;
  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-rule">
          <div className="h-full rounded-full bg-green transition-[width] duration-300" style={{ width: `${(count / Math.max(1, steps.length)) * 100}%` }} />
        </div>
        <span className="text-sm tabular-nums text-ink-2" aria-live="polite">
          {count === steps.length && count > 0 ? "All done" : `${count} of ${steps.length} done`}
        </span>
      </div>
      <ol className="space-y-1">
        {steps.map((s, i) => (
          <li key={i}>
            <label className="-mx-3 flex cursor-pointer gap-4 rounded-xl p-3 hover:bg-paper/70">
              <input
                type="checkbox"
                checked={done[i]}
                onChange={(e) => setDone((d) => d.map((x, j) => (j === i ? e.target.checked : x)))}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ring-1 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-pen ${
                  done[i] ? "bg-green text-white ring-green" : "bg-paper text-ink ring-rule"
                }`}
              >
                {done[i] ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span className={done[i] ? "text-ink-3" : ""}>
                <span className="flex flex-wrap items-baseline gap-x-3">
                  <span className={`font-semibold ${done[i] ? "line-through" : ""}`}>{s.title}</span>
                  {s.when && <span className="text-sm text-pen">{s.when}</span>}
                </span>
                <span className="mt-0.5 block text-[15px] leading-relaxed text-ink-2">
                  <Explain>{s.detail}</Explain>
                </span>
              </span>
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}

function briefAsText(r: Result): string {
  const b = r.brief;
  const lines = [b.headline, `${r.intake.address}, ${placeLabel(r.place)}`, "", b.summary];
  if (b.answers.length) lines.push("", "YOUR QUESTIONS", ...b.answers.map((a) => `- ${a.question} ${VERDICT[a.verdict].label}. ${a.answer}`));
  lines.push(
    "",
    "YOUR RIGHTS",
    ...b.rights.map((x) => `- ${x.title}: ${x.plain} (${x.citation?.label}${x.citation?.url ? `, ${x.citation.url}` : ""})`),
    "",
    "WHAT TO DO",
    ...b.steps.map((s, i) => `${i + 1}. ${s.title}${s.when ? ` (${s.when})` : ""}: ${s.detail}`),
  );
  if (b.leaseFlags.length) lines.push("", "LEASE CLAUSES TO QUESTION", ...b.leaseFlags.map((f) => `- ${f.clause}: ${f.problem}`));
  if (b.contacts.length)
    lines.push("", "GET HELP", ...b.contacts.map((c) => `- ${c.name}: ${c.helpsWith}${c.phone ? `, ${c.phone}` : ""}${c.url ? `, ${c.url}` : ""}`));
  lines.push("", "Legal information, not legal advice.");
  return lines.join("\n");
}
