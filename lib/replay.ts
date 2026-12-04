import { SAMPLES } from "./samples";
import type { StreamEvent } from "./types";

/** True on the static GitHub Pages build, where there's no server to run live checks. */
export const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Replays a sample case as the same event stream a live check produces, with realistic pacing. */
export async function* replaySample(which: "nyc" | "sf"): AsyncGenerator<StreamEvent> {
  const s = SAMPLES[which];
  const queries =
    which === "nyc"
      ? ["NYC heat season requirements HPD", "NY Real Property Law 227-e breaking a lease", "418 Halsey Example St Brooklyn landlord reviews"]
      : ["San Francisco DBI inspection mold leak", "SF short-term rental rules tenants sublet", "2290 Example Ave San Francisco tenant reviews"];
  const flagged = s.caseFile.clauses.filter((c) => c.concern !== "ok").length;

  yield { type: "step", id: "place", state: "done", note: `${s.place.neighborhood}, ${which === "sf" ? "San Francisco" : s.place.borough}` };
  yield { type: "step", id: "lease", state: "active" };
  yield { type: "step", id: "records", state: "active" };
  await wait(1300);
  yield { type: "step", id: "records", state: "done", note: `${s.records.reduce((n, r) => n + (r.kind === "list" ? 0 : r.total), 0)} city records found` };
  await wait(800);
  yield { type: "step", id: "lease", state: "done", note: `${flagged} clauses to look at, photos reviewed` };
  yield { type: "step", id: "research", state: "active" };
  for (const q of queries) {
    await wait(1000);
    yield { type: "search", query: q };
  }
  await wait(1100);
  yield { type: "step", id: "research", state: "done", note: `${queries.length} searches` };
  yield { type: "step", id: "brief", state: "done" };
  yield { type: "result", result: { ...s, checkedAt: new Date().toISOString() } };
}
