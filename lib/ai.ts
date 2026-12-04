import Anthropic from "@anthropic-ai/sdk";
import type { Brief, CaseFile, Intake, Place, RecordsSummary } from "./types";
import { GROUNDING, OFFICIAL_SOURCES, issueLabel, placeLabel } from "./places";

const MODEL = process.env.AI_MODEL || "claude-sonnet-5-5";

let client: Anthropic | null = null;
function anthropic() {
  client ??= new Anthropic();
  return client;
}

export interface Upload {
  name: string;
  mediaType: string;
  data: string; // base64
}

/* ------------------------------------------------------------------ */
/* 1. Read the lease into a fixed-shape case file                      */
/* ------------------------------------------------------------------ */

const caseFileTool: Anthropic.Tool = {
  name: "save_case_file",
  description: "Save the facts pulled from the tenant's lease and documents.",
  input_schema: {
    type: "object",
    properties: {
      tenant: { type: "string", description: "Tenant name(s) as written" },
      landlord: { type: "string", description: "Landlord or management company" },
      address: { type: "string" },
      unit: { type: "string" },
      rent: { type: "string", description: "Monthly rent, e.g. $2,850" },
      deposit: { type: "string" },
      leaseStart: { type: "string" },
      leaseEnd: { type: "string" },
      leaseType: { type: "string", description: "e.g. 12-month fixed term, month-to-month" },
      rentRegulation: {
        type: "string",
        description: "Any sign the unit is rent-stabilized/rent-controlled, or 'unknown'",
      },
      clauses: {
        type: "array",
        description:
          "4–8 clauses that matter most for the tenant's issue or that may conflict with local law (fees, repairs, heat, entry, deposit, renewal, waivers).",
        items: {
          type: "object",
          properties: {
            title: { type: "string", description: "Short name, e.g. 'Late fee'" },
            quote: { type: "string", description: "Exact wording from the lease, max 60 words" },
            topic: { type: "string" },
            concern: {
              type: "string",
              enum: ["ok", "review", "conflict"],
              description: "conflict = likely unenforceable under local law; review = worth a closer look",
            },
            note: { type: "string", description: "One plain sentence on why it matters" },
          },
          required: ["title", "quote", "topic", "concern", "note"],
        },
      },
    },
    required: ["clauses"],
  },
};

export async function readLease(files: Upload[], intake: Intake, place: Place): Promise<CaseFile> {
  const blocks: Anthropic.ContentBlockParam[] = files.map((f) =>
    f.mediaType === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: f.data }, title: f.name }
      : {
          type: "image",
          source: { type: "base64", media_type: f.mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif", data: f.data },
        },
  );

  const res = await anthropic().messages.create({
    model: MODEL,
    max_tokens: 4000,
    system:
      "You read residential leases for tenants. Extract facts exactly as written; never guess values that aren't in the documents. Quote clauses verbatim.",
    tools: [caseFileTool],
    tool_choice: { type: "tool", name: "save_case_file" },
    messages: [
      {
        role: "user",
        content: [
          ...blocks,
          {
            type: "text",
            text: `These are a tenant's lease pages and related documents. The unit is in ${placeLabel(place)} (${place.city === "sf" ? "California" : "New York"}). Their issue: ${issueLabel(intake.issue)}. "${intake.details}". Save the case file, picking the clauses most relevant to this issue and any that may conflict with ${place.cityName} or ${place.state} tenant law.`,
          },
        ],
      },
    ],
  });

  const use = res.content.find((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
  const input = (use?.input ?? {}) as Partial<CaseFile>;
  return { ...input, clauses: input.clauses ?? [], hasLease: true };
}

/* ------------------------------------------------------------------ */
/* 2. Research current law + the building, then write the brief       */
/* ------------------------------------------------------------------ */

const citation = {
  type: "object",
  properties: { label: { type: "string" }, url: { type: "string" } },
  required: ["label"],
};

const briefTool: Anthropic.Tool = {
  name: "submit_brief",
  description: "Submit the tenant's finished rights brief. Call exactly once, after researching.",
  input_schema: {
    type: "object",
    properties: {
      headline: { type: "string", description: "One sentence, the bottom line, under 25 words" },
      summary: { type: "string", description: "2–3 sentences: where the tenant stands and the most important move" },
      rights: {
        type: "array",
        description: "3–6 rights that apply to this situation",
        items: {
          type: "object",
          properties: {
            title: { type: "string", description: "The right, as a short statement" },
            plain: { type: "string", description: "What it means for them, 1–2 sentences" },
            why: { type: "string", description: "Why it applies to their facts" },
            strength: { type: "string", enum: ["clear", "likely", "depends"] },
            citation,
          },
          required: ["title", "plain", "why", "strength", "citation"],
        },
      },
      leaseFlags: {
        type: "array",
        description: "Lease clauses that conflict with or are limited by law. Empty if no lease or none found.",
        items: {
          type: "object",
          properties: {
            clause: { type: "string" },
            quote: { type: "string" },
            problem: { type: "string" },
            citation,
          },
          required: ["clause", "quote", "problem"],
        },
      },
      building: {
        type: "object",
        properties: {
          summary: { type: "string", description: "What public records and reviews suggest about this building, 1–2 sentences. Say plainly if little was found." },
          signals: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                detail: { type: "string" },
                url: { type: "string" },
                kind: { type: "string", enum: ["record", "review", "news"] },
              },
              required: ["label", "detail", "kind"],
            },
          },
        },
        required: ["summary", "signals"],
      },
      options: {
        type: "array",
        description: "Formal routes if talking to the landlord doesn't work (agency complaint, Rent Board/HCR petition, Housing Court, small claims, repair-and-deduct). 2–4 items.",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            when: { type: "string", description: "When this route fits" },
            outcome: { type: "string", description: "What it can get them" },
            effort: { type: "string", description: "Cost, time, and what to bring" },
            url: { type: "string" },
          },
          required: ["name", "when", "outcome", "effort"],
        },
      },
      steps: {
        type: "array",
        description: "Ordered next steps, 3–6, starting with what to do today",
        items: {
          type: "object",
          properties: {
            title: { type: "string" },
            detail: { type: "string" },
            when: { type: "string", description: "e.g. 'Today', 'Within 7 days', 'If no reply by Dec 10'" },
          },
          required: ["title", "detail"],
        },
      },
      contacts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            helpsWith: { type: "string" },
            phone: { type: "string" },
            url: { type: "string" },
          },
          required: ["name", "helpsWith"],
        },
      },
      letter: {
        type: "string",
        description: "A short, firm, polite letter from the tenant to the landlord about this issue, citing the law. Use [brackets] for anything unknown. Plain text with line breaks.",
      },
      sources: {
        type: "array",
        items: {
          type: "object",
          properties: { title: { type: "string" }, url: { type: "string" } },
          required: ["title", "url"],
        },
      },
    },
    required: ["headline", "summary", "rights", "leaseFlags", "building", "options", "steps", "contacts", "letter", "sources"],
  },
};

function briefPrompt(intake: Intake, place: Place, caseFile: CaseFile, records: RecordsSummary[]) {
  const today = new Date().toLocaleDateString("en-US", { dateStyle: "long", timeZone: place.city === "sf" ? "America/Los_Angeles" : "America/New_York" });
  const contacted = { "not-yet": "has not told the landlord yet", verbally: "has told the landlord verbally", "in-writing": "has told the landlord in writing" }[intake.contacted];

  return `Today is ${today}.

TENANT'S SITUATION
- Location: ${intake.address}${intake.unit ? `, ${intake.unit}` : ""}, ${placeLabel(place)} ${place.zip}
- Issue: ${issueLabel(intake.issue)}
- In their words: "${intake.details}"
- Started: ${intake.startedOn || "not given"}
- The tenant ${contacted}.

CASE FILE FROM THEIR LEASE
${caseFile.hasLease ? JSON.stringify(caseFile, null, 2) : "No lease uploaded. Don't invent lease terms."}

BUILDING RECORDS FROM CITY OPEN DATA
${records.length ? records.map((r) => `${r.source}: ${r.total} found${r.open !== undefined ? `, ${r.open} open` : ""}\n${r.lines.map((l) => `  - ${l}`).join("\n")}`).join("\n") : "Lookup unavailable; use search instead."}

${GROUNDING[place.city]}

WHAT TO DO
1. Search to confirm the current rules for this exact issue in ${place.cityName} and ${place.state}, and anything that changed recently. Prefer: ${OFFICIAL_SOURCES[place.city].join("; ")}.
2. Search for this building by address: code violations, tenant reviews (e.g. Openigloo, Yelp, Reddit), news about the landlord. Reviews are anecdotal; label them that way.
3. Call submit_brief.`;
}

const SYSTEM = `You are Clause, a tenant-rights research assistant for renters in San Francisco and New York City.

How you write:
- Second person, plain words, short sentences. A stressed renter on a phone should get it in one read.
- Every right cites a specific law or official page. Only use URLs you actually found or that are well-established official pages. Never invent a URL.
- Be honest about strength: "clear" only when the law plainly covers their facts; "depends" when key facts are missing (say which).
- This is legal information, not legal advice. Don't tell them they "should sue." Lay out options, what each involves and what it can get them, and point to free legal help.
- Concrete dates and deadlines when the law sets them.
- Use at most 6 searches, then call submit_brief exactly once.`;

export async function writeBrief(
  intake: Intake,
  place: Place,
  caseFile: CaseFile,
  records: RecordsSummary[],
  onSearch: (query: string) => void,
): Promise<Brief> {
  const tools: Anthropic.ToolUnion[] = [
    {
      type: "web_search_20250305",
      name: "web_search",
      max_uses: 6,
      user_location: {
        type: "approximate",
        city: place.city === "sf" ? "San Francisco" : "New York",
        region: place.city === "sf" ? "California" : "New York",
        country: "US",
        timezone: place.city === "sf" ? "America/Los_Angeles" : "America/New_York",
      },
    },
    briefTool,
  ];

  const messages: Anthropic.MessageParam[] = [{ role: "user", content: briefPrompt(intake, place, caseFile, records) }];
  let force = false;

  for (let turn = 0; turn < 5; turn++) {
    const stream = anthropic().messages.stream({
      model: MODEL,
      max_tokens: 12000,
      system: SYSTEM,
      tools,
      messages,
      ...(force ? { tool_choice: { type: "tool" as const, name: "submit_brief" } } : {}),
    });
    stream.on("contentBlock", (block) => {
      if (block.type === "server_tool_use" && block.name === "web_search") {
        const query = (block.input as { query?: string })?.query;
        if (query) onSearch(query);
      }
    });
    const msg = await stream.finalMessage();

    const submitted = msg.content.find(
      (b): b is Anthropic.ToolUseBlock => b.type === "tool_use" && b.name === "submit_brief",
    );
    if (submitted) return normalizeBrief(submitted.input);

    messages.push({ role: "assistant", content: msg.content });
    if (msg.stop_reason === "pause_turn") continue;
    messages.push({ role: "user", content: "Call submit_brief now with the complete brief." });
    force = true;
  }
  throw new Error("The research didn't finish. Try again.");
}

function normalizeBrief(raw: unknown): Brief {
  const b = (raw ?? {}) as Partial<Brief>;
  return {
    headline: b.headline ?? "",
    summary: b.summary ?? "",
    rights: b.rights ?? [],
    leaseFlags: b.leaseFlags ?? [],
    building: { summary: b.building?.summary ?? "", signals: b.building?.signals ?? [] },
    options: b.options ?? [],
    steps: b.steps ?? [],
    contacts: b.contacts ?? [],
    letter: b.letter ?? "",
    sources: b.sources ?? [],
  };
}
