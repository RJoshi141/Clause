import Link from "next/link";
import { Footer, Header } from "./ui";

export interface LegalSection {
  title: string;
  body: React.ReactNode;
}

/** Shared layout for the Terms of Use and Privacy Policy pages. */
export function LegalPage({
  title,
  updated,
  summary,
  sections,
}: {
  title: string;
  updated: string;
  summary: string[];
  sections: LegalSection[];
}) {
  return (
    <div className="min-h-dvh">
      <Header>
        <Link
          href="/"
          className="inline-flex items-center rounded-full bg-paper px-5 py-2.5 text-[15px] font-semibold ring-1 ring-rule transition-all hover:ring-ink-3"
        >
          Back to Clause
        </Link>
      </Header>

      <main className="mx-auto max-w-2xl px-5 pb-20 pt-6 sm:px-8">
        <h1 className="text-[2.4rem] font-bold leading-tight tracking-[-0.025em]">{title}</h1>
        <p className="mt-2 text-ink-3">Last updated {updated}</p>

        <section aria-labelledby="short-h" className="mt-8 rounded-2xl bg-paper p-6 ring-1 ring-rule">
          <h2 id="short-h" className="font-semibold text-pen">
            The short version
          </h2>
          <ul className="mt-3 space-y-2">
            {summary.map((s) => (
              <li key={s} className="flex gap-3 leading-relaxed">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-pen" />
                {s}
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="On this page" className="mt-10">
          <ol className="columns-1 gap-8 space-y-1.5 text-[15px] sm:columns-2">
            {sections.map((s, i) => (
              <li key={s.title} className="break-inside-avoid">
                <a href={`#s${i + 1}`} className="text-ink-2 hover:text-ink">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 space-y-10">
          {sections.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`} className="scroll-mt-6">
              <h2 className="flex items-baseline gap-3 text-xl font-bold tracking-[-0.01em]">
                <span className="font-serif text-pen">{i + 1}</span>
                {s.title}
              </h2>
              <div className="legal mt-3 space-y-3 leading-relaxed text-ink-2">{s.body}</div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
