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
      conditions: {
        type: "array",
        description: "From the photos only: short factual observations about the unit's condition, e.g. 'Black mold around the bathroom vent'. Empty if no photos.",
        items: { type: "string" },
      },
    },
    required: ["clauses", "conditions"],
  },
};

export async function readDocuments(files: Upload[], photos: Upload[], intake: Intake, place: Place): Promise<CaseFile> {
  const toBlock = (f: Upload): Anthropic.ContentBlockParam =>
    f.mediaType === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: f.data }, title: f.name }
      : {
          type: "image",
          source: { type: "base64", media_type: f.mediaType as "image/jpeg" | "image/png" | "image/webp" | "image/gif", data: f.data },
        };
  const blocks: Anthropic.ContentBlockParam[] = [
    ...(files.length ? [{ type: "text" as const, text: "LEASE AND DOCUMENTS:" }, ...files.map(toBlock)] : []),
    ...(photos.length ? [{ type: "text" as const, text: "PHOTOS OF THE APARTMENT'S CONDITION:" }, ...photos.map(toBlock)] : []),
  ];

  // This model doesn't accept a forced tool_choice, so ask for the tool and nudge once if needed.
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: [
        ...blocks,
        {
          type: "text",
          text: `These are a tenant's documents${photos.length ? " and photos of their apartment" : ""}. The unit is in ${placeLabel(place)} (${place.city === "sf" ? "California" : "New York"}). Their issue: ${issueLabel(intake.issue)}. "${intake.details}". Call save_case_file: pick the lease clauses most relevant to this issue and any that may conflict with ${place.cityName} or ${place.state} tenant law, and describe what the photos show about the unit's condition. If there's no lease, leave clauses empty. Reply only with the save_case_file call.`,
        },
      ],
    },
  ];

  let use: Anthropic.ToolUseBlock | undefined;
  for (let turn = 0; turn < 2 && !use; turn++) {
    const res = await anthropic().messages.create({
      model: MODEL,
      max_tokens: 6000,
      system:
        "You read residential leases for tenants. Extract facts exactly as written; never guess values that aren't in the documents. Quote clauses verbatim. Always respond by calling the save_case_file tool.",
      tools: [caseFileTool],
      messages,
    });
    use = res.content.find((b): b is Anthropic.ToolUseBlock => b.type === "tool_use" && b.name === "save_case_file");
    if (!use) {
      messages.push({ role: "assistant", content: res.content });
      messages.push({ role: "user", content: "Now call save_case_file with what you found." });
    }
  }
  return normalizeCaseFile(use?.input, files.length > 0);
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
      headline: { type: "string", description: "The bottom line in plain words, under 14 words" },
      summary: { type: "string", description: "Max 2 short sentences: where they stand and the most important move" },
      rights: {
        type: "array",
        description: "3–5 rights that apply to this situation, most important first",
        items: {
          type: "object",
          properties: {
            title: { type: "string", description: "The right, under 8 words" },
            plain: { type: "string", description: "What it means for them, one sentence under 30 words" },
            why: { type: "string", description: "Why it applies to their facts, one short sentence" },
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
        description: "Ordered next steps, 3–5, starting with what to do today. Titles under 6 words.",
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
      answers: {
        type: "array",
        description: "One entry per question the tenant asked, in the same order. Empty if they asked none.",
        items: {
          type: "object",
          properties: {
            question: { type: "string" },
            verdict: { type: "string", enum: ["yes", "no", "depends"], description: "The short answer" },
            answer: { type: "string", description: "Max 2 sentences. Use their numbers (rent, dates) when estimating costs." },
            citation,
          },
          required: ["question", "verdict", "answer"],
        },
      },
      complaint: {
        type: "string",
        description: "2–3 sentence factual description the tenant can paste into a 311 or city complaint form. Empty if the issue isn't something to report to the city.",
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
    required: ["headline", "summary", "rights", "leaseFlags", "building", "options", "steps", "contacts", "answers", "complaint", "letter", "sources"],
  },
};

function factsLines(intake: Intake): string {
  const f = intake.facts;
  const rows = [
    f.tenantName && `Tenant: ${f.tenantName}`,
    f.landlord && `Landlord: ${f.landlord}`,
    f.leaseStart && `Lease started: ${f.leaseStart}`,
    (f.monthToMonth || f.leaseEnd) && `Lease ends: ${f.monthToMonth ? "month-to-month / ongoing" : f.leaseEnd}`,
    f.rentStart && `Rent at move-in: ${f.rentStart}`,
    f.rentNow && `Rent now: ${f.rentNow}`,
    f.deposit && `Deposit paid: ${f.deposit}`,
    f.originalTenant && `Original tenant on the lease: ${f.originalTenant}`,
  ].filter(Boolean);
  return rows.length ? `\nLEASE FACTS THE TENANT ENTERED\n${rows.map((r) => `- ${r}`).join("\n")}\n` : "";
}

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
${factsLines(intake)}
QUESTIONS THEY WANT ANSWERED
${intake.questions.length ? intake.questions.map((q, i) => `${i + 1}. ${q}`).join("\n") : "None."}

CASE FILE FROM THEIR LEASE AND PHOTOS
${caseFile.hasLease || caseFile.conditions.length ? JSON.stringify(caseFile, null, 2) : "No lease or photos uploaded. Don't invent lease terms."}

BUILDING RECORDS FROM CITY OPEN DATA
${records.length ? records.map((r) => `${r.source}: ${r.total} found${r.open !== undefined ? `, ${r.open} open` : ""}\n${r.lines.map((l) => `  - ${l}`).join("\n")}`).join("\n") : "Lookup unavailable; use search instead."}

${GROUNDING[place.city]}

WHAT TO DO
1. Search to confirm the current rules for this exact issue in ${place.cityName} and ${place.state}, and anything that changed recently. Prefer: ${OFFICIAL_SOURCES[place.city].join("; ")}.
2. Search for this building by address: code violations, tenant reviews (e.g. Openigloo, Yelp, Reddit), news about the owner or landlord. Reviews are anecdotal; label them that way.${intake.issue === "landlord" ? " This tenant mainly wants to know about the landlord: dig deeper here (owner, other buildings, lawsuits, news)." : ""}
3. Answer each of their questions with a verdict and a short answer specific to their lease and city.
4. Call submit_brief.`;
}

const SYSTEM = `You are Clause, a tenant-rights research assistant for renters in San Francisco and New York City.

How you write:
- Second person, plain words, short sentences. A stressed renter on a phone should get it in one read. Be brief: respect every length limit in the schema.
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

  for (let turn = 0; turn < 5; turn++) {
    const stream = anthropic().messages.stream({
      model: MODEL,
      max_tokens: 12000,
      system: SYSTEM,
      tools,
      messages,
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
    messages.push({ role: "user", content: "Stop searching. Call submit_brief now with the complete brief." });
  }
  throw new Error("The research didn't finish. Try again.");
}

/* ------------------------------------------------------------------ */
/* Response cleanup                                                    */
/* ------------------------------------------------------------------ */
// Model output usually matches the schema, but a field can arrive as a JSON
// string, a single object, or be missing. Coerce everything so the UI never
// receives the wrong shape.

type Obj = Record<string, unknown>;

// Tool-call markup the model sometimes leaks into a string value,
// e.g. `<parameter name="summary">text</parameter>`.
const MARKUP = /<\/?(?:[a-z]+:)?(?:parameter|invoke|function_calls)\b[^>]*>/gi;

/** Turns `<parameter name="a">x</parameter><parameter name="b">[...]</parameter>` into { a: "x", b: [...] }. */
function parseParams(t: string): Obj | null {
  const re = /<(?:[a-z]+:)?parameter\s+name="([^"]+)">([\s\S]*?)(?=<\/?(?:[a-z]+:)?parameter\b|$)/gi;
  const out: Obj = {};
  for (const m of t.matchAll(re)) out[m[1]] = parseMaybe(m[2].replace(MARKUP, "").trim());
  return Object.keys(out).length ? out : null;
}

function parseMaybe(v: unknown): unknown {
  if (typeof v !== "string") return v;
  const t = v.trim();
  if (/<(?:[a-z]+:)?parameter\s+name=/i.test(t)) return parseParams(t) ?? t.replace(MARKUP, "").trim();
  if (!/^[[{]/.test(t)) return v;
  try {
    return JSON.parse(t);
  } catch {
    return v;
  }
}

function list(v: unknown): Obj[] {
  const x = parseMaybe(v);
  if (Array.isArray(x)) return x.map(parseMaybe).filter((i): i is Obj => !!i && typeof i === "object" && !Array.isArray(i));
  if (x && typeof x === "object") return [x as Obj];
  return [];
}

function obj(v: unknown): Obj {
  const x = parseMaybe(v);
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Obj) : {};
}

function str(v: unknown): string {
  if (typeof v === "string") return v.replace(MARKUP, "").replace(/\s{2,}/g, " ").trim();
  if (typeof v === "number") return String(v);
  return "";
}

function optStr(v: unknown): string | undefined {
  return str(v) || undefined;
}

function url(v: unknown): string | undefined {
  const u = str(v);
  return /^https?:\/\//.test(u) ? u : undefined;
}

function toCitation(v: unknown) {
  if (typeof v === "string") return { label: v };
  const c = obj(v);
  return { label: str(c.label) || str(c.title), url: url(c.url) };
}

function oneOf<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

export function normalizeCaseFile(raw: unknown, hasLease = true): CaseFile {
  const c = obj(raw);
  return {
    tenant: optStr(c.tenant),
    landlord: optStr(c.landlord),
    address: optStr(c.address),
    unit: optStr(c.unit),
    rent: optStr(c.rent),
    deposit: optStr(c.deposit),
    leaseStart: optStr(c.leaseStart),
    leaseEnd: optStr(c.leaseEnd),
    leaseType: optStr(c.leaseType),
    rentRegulation: optStr(c.rentRegulation),
    clauses: list(c.clauses)
      .map((x) => ({
        title: str(x.title),
        quote: str(x.quote),
        topic: str(x.topic),
        concern: oneOf(x.concern, ["ok", "review", "conflict"] as const, "review"),
        note: str(x.note),
      }))
      .filter((x) => x.title && x.quote),
    conditions: (Array.isArray(parseMaybe(c.conditions)) ? (parseMaybe(c.conditions) as unknown[]) : []).map(str).filter(Boolean),
    hasLease,
  };
}

export function normalizeBrief(raw: unknown): Brief {
  const b = obj(raw);
  const building = obj(b.building);
  return {
    headline: str(b.headline) || "Here's where you stand.",
    summary: str(b.summary),
    rights: list(b.rights)
      .map((r) => ({
        title: str(r.title),
        plain: str(r.plain),
        why: str(r.why),
        strength: oneOf(r.strength, ["clear", "likely", "depends"] as const, "depends"),
        citation: toCitation(r.citation),
      }))
      .filter((r) => r.title),
    leaseFlags: list(b.leaseFlags)
      .map((f) => ({
        clause: str(f.clause),
        quote: str(f.quote),
        problem: str(f.problem),
        citation: f.citation ? toCitation(f.citation) : undefined,
      }))
      .filter((f) => f.clause && f.problem),
    building: {
      summary: str(building.summary) || (typeof b.building === "string" ? str(b.building) : ""),
      signals: list(building.signals)
        .map((s) => ({
          label: str(s.label),
          detail: str(s.detail),
          url: url(s.url),
          kind: oneOf(s.kind, ["record", "review", "news"] as const, "record"),
        }))
        .filter((s) => s.label),
    },
    options: list(b.options)
      .map((o) => ({ name: str(o.name), when: str(o.when), outcome: str(o.outcome), effort: str(o.effort), url: url(o.url) }))
      .filter((o) => o.name),
    steps: list(b.steps)
      .map((s) => ({ title: str(s.title), detail: str(s.detail), when: optStr(s.when) }))
      .filter((s) => s.title),
    contacts: list(b.contacts)
      .map((c) => ({ name: str(c.name), helpsWith: str(c.helpsWith), phone: optStr(c.phone), url: url(c.url) }))
      .filter((c) => c.name),
    letter: str(b.letter),
    complaint: str(b.complaint),
    answers: list(b.answers)
      .map((a) => ({
        question: str(a.question),
        verdict: oneOf(a.verdict, ["yes", "no", "depends"] as const, "depends"),
        answer: str(a.answer),
        citation: a.citation ? toCitation(a.citation) : undefined,
      }))
      .filter((a) => a.question && a.answer),
    sources: list(b.sources)
      .map((s) => ({ title: str(s.title) || str(s.url), url: url(s.url) ?? "" }))
      .filter((s) => s.url),
  };
}
