/**
 * The hero: a lease page, marked up the way Clause marks up yours.
 * Highlighted clauses on paper, with ballpoint notes in the margin.
 */
export function LeaseSheet() {
  return (
    <figure
      aria-label="Example of a lease marked up by Clause"
      className="relative mx-auto w-full max-w-[560px] rotate-[0.6deg] rounded-[3px] bg-paper p-6 shadow-[0_1px_0_#c9cfca,0_18px_40px_-18px_rgba(21,32,43,.28)] sm:p-8"
    >
      <div className="mb-5 flex items-baseline justify-between border-b border-rule pb-3 font-serif text-[13px] text-ink-3">
        <span>Residential Lease Agreement</span>
        <span>Page 4 of 11</span>
      </div>

      <div className="grid gap-x-6 gap-y-6 font-serif text-[14.5px] leading-[1.75] text-ink sm:grid-cols-[1fr_170px]">
        <p>
          <span className="font-medium">14. Services.</span>{" "}
          <span className="hl hl-sweep [animation-delay:400ms]">
            Tenant waives any claim against Landlord for interruption of heat, hot water, or repairs,
          </span>{" "}
          howsoever caused.
        </p>
        <Note delay="1100ms">
          Doesn&rsquo;t hold up. In both California and New York, a lease can&rsquo;t waive your right to a livable home.
        </Note>

        <p className="text-ink-2">
          <span className="font-medium text-ink">15. Use.</span> The premises shall be used as a private residence only, for
          not more than two persons.
        </p>
        <span className="hidden sm:block" />

        <p>
          <span className="font-medium">16. Late charges.</span> Rent received after the 1st shall incur{" "}
          <span className="hl hl-sweep [animation-delay:1500ms]">a late charge of $150.</span>
        </p>
        <Note delay="2200ms">
          Over the limit in New York: $50 or 5% of rent, and only after 5 days. In SF it has to match the landlord&rsquo;s
          real cost.
        </Note>
      </div>
    </figure>
  );
}

function Note({ children, delay }: { children: React.ReactNode; delay: string }) {
  return (
    <p
      style={{ animationDelay: delay }}
      className="pen-note animate-[fadein_.5s_ease-out_both] self-start pl-3 font-sans text-[13px] leading-snug motion-reduce:animate-none"
    >
      {children}
    </p>
  );
}
