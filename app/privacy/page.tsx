import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Clause",
  description: "How Clause handles what you enter and upload.",
};

const CONTACT = "https://github.com/RJoshi141/Clause/issues";

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 4, 2026"
      summary={[
        "No accounts, no tracking cookies, no ads, no analytics.",
        "What you enter and upload is used only to produce your results. Clause doesn’t save it.",
        "To produce results, your details are sent to an AI provider, a web search and city open-data portals. On the demo site, nothing you enter leaves your browser.",
      ]}
      sections={[
        {
          title: "What we collect",
          body: (
            <>
              <p>When you use Clause, you may give us:</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>your address, ZIP code and apartment number;</li>
                <li>a description of your housing problem and any questions you ask;</li>
                <li>lease details you type in, such as rent, dates and your landlord&rsquo;s name;</li>
                <li>files you upload, such as your lease, notices and photos of your apartment.</li>
              </ul>
              <p>
                We don&rsquo;t ask you to create an account, and we don&rsquo;t collect payment information. Please don&rsquo;t
                upload information you don&rsquo;t need to, such as Social Security or bank account numbers. You can cover them
                before uploading.
              </p>
            </>
          ),
        },
        {
          title: "How we use it",
          body: (
            <p>
              We use what you provide only to produce your results: to read your lease, find the rules that apply, look up
              public records about your building, and write your summary and letter. We don&rsquo;t use it for advertising,
              we don&rsquo;t build a profile of you, and we don&rsquo;t sell or share it for marketing.
            </p>
          ),
        },
        {
          title: "Who it’s shared with",
          body: (
            <>
              <p>To produce results, Clause sends information to these service providers:</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong className="font-semibold text-ink">AI provider (Anthropic):</strong> your description, questions,
                  lease details and uploaded files, so they can be read and your results written. This includes web searches
                  the AI runs about the law and your building.
                </li>
                <li>
                  <strong className="font-semibold text-ink">City open-data portals (NYC Open Data, DataSF):</strong> your
                  street address and ZIP code, to look up public building records.
                </li>
                <li>
                  <strong className="font-semibold text-ink">Hosting provider:</strong> the company that serves this website
                  may keep standard technical logs, such as IP addresses and request times, under its own policies.
                </li>
              </ul>
              <p>
                These providers handle data under their own terms and privacy policies. We may also disclose information if
                the law requires it.
              </p>
            </>
          ),
        },
        {
          title: "How long we keep it",
          body: (
            <p>
              Clause doesn&rsquo;t store what you enter or upload. Files are read in memory to produce your results and then
              discarded, and nothing is saved to a database. Your results exist only in your browser tab until you close it or
              start a new case. Service providers may keep data for a limited time under their own policies.
            </p>
          ),
        },
        {
          title: "The demo site",
          body: (
            <p>
              On the public demo, Clause shows sample cases. What you type there stays in your browser and isn&rsquo;t sent
              to any AI provider or data portal.
            </p>
          ),
        },
        {
          title: "Cookies and tracking",
          body: (
            <p>
              Clause doesn&rsquo;t use advertising or analytics cookies, and doesn&rsquo;t track you across other websites.
            </p>
          ),
        },
        {
          title: "Security",
          body: (
            <p>
              Information is sent over encrypted connections (HTTPS), and our API keys are kept on the server, never in your
              browser. No system is perfectly secure, so please share only what you need.
            </p>
          ),
        },
        {
          title: "Children",
          body: <p>Clause is meant for adults. We don&rsquo;t knowingly collect information from children under 13.</p>,
        },
        {
          title: "Your rights",
          body: (
            <p>
              Because Clause doesn&rsquo;t store your information, there&rsquo;s usually nothing for us to access or delete. If
              you live in California, you have rights under the California Consumer Privacy Act, and we don&rsquo;t sell or
              share personal information as those terms are defined there. To ask about data held by a service provider,
              contact that provider directly.
            </p>
          ),
        },
        {
          title: "Changes and contact",
          body: (
            <p>
              We&rsquo;ll update the date at the top of this page if this policy changes. Questions? Open an issue on{" "}
              <a href={CONTACT} target="_blank" rel="noreferrer" className="text-pen underline underline-offset-2">
                Clause&rsquo;s GitHub page
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
