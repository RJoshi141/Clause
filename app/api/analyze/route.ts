import { readDocuments, writeBrief, type Upload } from "@/lib/ai";
import { resolvePlace } from "@/lib/places";
import { lookupBuilding } from "@/lib/records";
import { SAMPLES } from "@/lib/samples";
import type { CaseFile, Intake, IssueId, LandlordContact, LeaseFacts, StreamEvent } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_FILES = 10;
const MAX_BYTES = 24 * 1024 * 1024;
const ACCEPTED = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "image/gif"]);

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Streams newline-delimited JSON events so the UI can show each step as it
 * happens. Uploaded files are read in memory and never written to disk.
 */
export async function POST(req: Request) {
  const form = await req.formData();
  const sample = form.get("sample");
  const encoder = new TextEncoder();

  const body = new ReadableStream({
    async start(controller) {
      const send = (e: StreamEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      try {
        if (sample === "nyc" || sample === "sf") {
          await playSample(sample, send);
        } else {
          await analyze(form, send);
        }
      } catch (err) {
        console.error("[analyze]", err instanceof Error ? err.message : err);
        send({ type: "error", message: friendlyError(err) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}

async function analyze(form: FormData, send: (e: StreamEvent) => void) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new UserError("Add an ANTHROPIC_API_KEY to .env.local to check a real case. You can still try a sample case.");
  }

  const intake: Intake = {
    zip: String(form.get("zip") ?? ""),
    address: String(form.get("address") ?? "").trim(),
    unit: String(form.get("unit") ?? "").trim() || undefined,
    issue: (String(form.get("issue") ?? "other") as IssueId),
    details: String(form.get("details") ?? "").trim().slice(0, 2000),
    startedOn: String(form.get("startedOn") ?? "") || undefined,
    contacted: (String(form.get("contacted") ?? "not-yet") as LandlordContact),
    questions: parseJson<unknown[]>(form.get("questions"), [])
      .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
      .map((q) => q.trim().slice(0, 300))
      .slice(0, 5),
    facts: cleanFacts(parseJson<Record<string, unknown>>(form.get("facts"), {})),
  };

  const place = resolvePlace(intake.zip);
  if (!place) throw new UserError("Clause covers San Francisco and New York City ZIP codes for now.");
  if (!intake.address) throw new UserError("Enter your street address so we can look up your building.");

  const getFiles = (k: string) => form.getAll(k).filter((f): f is File => f instanceof File && f.size > 0);
  const files = getFiles("files");
  const photos = getFiles("photos");
  const all = [...files, ...photos];
  if (all.length > MAX_FILES) throw new UserError(`Upload up to ${MAX_FILES} files in total.`);
  if (all.reduce((n, f) => n + f.size, 0) > MAX_BYTES) throw new UserError("Files are over 24 MB together. Try fewer pages or smaller photos.");
  const bad = all.find((f) => !ACCEPTED.has(f.type));
  if (bad) throw new UserError(`${bad.name} isn't a PDF or image. Upload a PDF, JPG or PNG.`);

  // 1. Lease and building records run in parallel.
  send({ type: "step", id: "place", state: "done", note: `${place.neighborhood}, ${place.city === "sf" ? "San Francisco" : place.borough}` });

  const toUpload = async (f: File): Promise<Upload> => ({
    name: f.name,
    mediaType: f.type,
    data: Buffer.from(await f.arrayBuffer()).toString("base64"),
  });

  const leasePromise: Promise<CaseFile> = all.length
    ? (async () => {
        send({ type: "step", id: "lease", state: "active" });
        const cf = await readDocuments(await Promise.all(files.map(toUpload)), await Promise.all(photos.map(toUpload)), intake, place);
        const flagged = cf.clauses.filter((c) => c.concern !== "ok").length;
        const parts = [
          files.length && `${flagged} clause${flagged === 1 ? "" : "s"} to look at`,
          photos.length && `${photos.length} photo${photos.length === 1 ? "" : "s"} reviewed`,
        ].filter(Boolean);
        send({ type: "step", id: "lease", state: "done", note: parts.join(", ") });
        return cf;
      })()
    : (async () => {
        send({ type: "step", id: "lease", state: "skipped", note: "No lease or photos uploaded" });
        return { clauses: [], conditions: [], hasLease: false };
      })();

  const recordsPromise = (async () => {
    send({ type: "step", id: "records", state: "active" });
    const records = await lookupBuilding(place, intake.address);
    const total = records.reduce((n, r) => n + r.total, 0);
    send({
      type: "step",
      id: "records",
      state: "done",
      note: records.length ? `${total} city record${total === 1 ? "" : "s"} found` : "City records unavailable, searching instead",
    });
    return records;
  })();

  const [caseFile, records] = await Promise.all([leasePromise, recordsPromise]);

  // 2. Research current law and the building, then write the brief.
  send({ type: "step", id: "research", state: "active" });
  let searches = 0;
  const brief = await writeBrief(intake, place, caseFile, records, (query) => {
    searches++;
    send({ type: "search", query });
  });
  send({ type: "step", id: "research", state: "done", note: `${searches} searches` });
  send({ type: "step", id: "brief", state: "done" });

  send({ type: "result", result: { intake, place, caseFile, records, brief, checkedAt: new Date().toISOString() } });
}

/** Replays a sample case with realistic pacing, for demos without an API key. */
async function playSample(which: "nyc" | "sf", send: (e: StreamEvent) => void) {
  const s = SAMPLES[which];
  const queries =
    which === "nyc"
      ? ["NYC heat season requirements HPD", "NY Real Property Law 227-e breaking a lease", "418 Halsey Example St Brooklyn landlord reviews"]
      : ["San Francisco DBI inspection mold leak", "SF short-term rental rules tenants sublet", "2290 Example Ave San Francisco tenant reviews"];

  send({ type: "step", id: "place", state: "done", note: `${s.place.neighborhood}, ${which === "sf" ? "San Francisco" : s.place.borough}` });
  send({ type: "step", id: "lease", state: "active" });
  send({ type: "step", id: "records", state: "active" });
  await wait(1400);
  send({ type: "step", id: "records", state: "done", note: `${s.records.reduce((n, r) => n + r.total, 0)} city records found` });
  await wait(900);
  send({ type: "step", id: "lease", state: "done", note: `${s.caseFile.clauses.filter((c) => c.concern !== "ok").length} clauses to look at, ${s.caseFile.conditions.length ? "photos reviewed" : "no photos"}` });
  send({ type: "step", id: "research", state: "active" });
  for (const q of queries) {
    await wait(1100);
    send({ type: "search", query: q });
  }
  await wait(1200);
  send({ type: "step", id: "research", state: "done", note: `${queries.length} searches` });
  send({ type: "step", id: "brief", state: "done" });
  send({ type: "result", result: { ...s, checkedAt: new Date().toISOString() } });
}

class UserError extends Error {}

function parseJson<T>(v: FormDataEntryValue | null, fallback: T): T {
  if (typeof v !== "string" || !v) return fallback;
  try {
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
}

function cleanFacts(raw: Record<string, unknown>): LeaseFacts {
  const s = (k: string) => (typeof raw[k] === "string" ? (raw[k] as string).trim().slice(0, 120) || undefined : undefined);
  const orig = raw.originalTenant;
  return {
    tenantName: s("tenantName"),
    landlord: s("landlord"),
    leaseStart: s("leaseStart"),
    leaseEnd: s("leaseEnd"),
    monthToMonth: raw.monthToMonth === true,
    rentNow: s("rentNow"),
    rentStart: s("rentStart"),
    deposit: s("deposit"),
    originalTenant: orig === "yes" || orig === "no" || orig === "unsure" ? orig : undefined,
  };
}

function friendlyError(err: unknown): string {
  if (err instanceof UserError) return err.message;
  const status = (err as { status?: number })?.status;
  if (status === 401) return "The API key was rejected. Check ANTHROPIC_API_KEY in .env.local.";
  if (status === 429 || status === 529) return "The service is busy. Wait a minute and try again.";
  return "Something went wrong while checking your case. Try again, or try a sample case.";
}
