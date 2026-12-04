import type { Place, RecordsSummary } from "./types";

/**
 * Public building records from city open-data portals (Socrata). No API key
 * needed. Every lookup fails soft: if a portal is down or the address doesn't
 * match, the brief still gets written from live search instead.
 */

const DIRECTIONALS = new Set(["N", "S", "E", "W", "NORTH", "SOUTH", "EAST", "WEST"]);
const SUFFIXES = new Set([
  "ST", "STREET", "AVE", "AV", "AVENUE", "BLVD", "BOULEVARD", "PL", "PLACE", "RD", "ROAD",
  "DR", "DRIVE", "LN", "LANE", "CT", "COURT", "TER", "TERRACE", "PKWY", "PARKWAY", "WAY", "SQ",
]);

export function parseAddress(address: string): { number: string; streetKey: string } | null {
  const cleaned = address.toUpperCase().replace(/[.,#]/g, " ").replace(/\s+/g, " ").trim();
  const m = cleaned.match(/^(\d+[A-Z]?(?:-\d+)?)\s+(.+)$/);
  if (!m) return null;
  const words = m[2]
    .split(" ")
    .map((w) => w.replace(/^(\d+)(ST|ND|RD|TH)$/, "$1"))
    .filter((w) => w && !DIRECTIONALS.has(w) && !SUFFIXES.has(w) && !/^(APT|UNIT)$/.test(w));
  if (!words.length) return null;
  return { number: m[1], streetKey: words[0] };
}

async function socrata(url: string): Promise<Record<string, string>[] | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(9000), cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

const q = (s: string) => s.replace(/'/g, "''");
const day = (iso?: string) => (iso ? iso.slice(0, 10) : "date unknown");
const trim = (s = "", n = 150) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

async function nycRecords(place: Place, number: string, streetKey: string): Promise<RecordsSummary[]> {
  const out: RecordsSummary[] = [];

  const hpdWhere = `zip='${q(place.zip)}' AND housenumber='${q(number)}' AND upper(streetname) like '%${q(streetKey)}%'`;
  const hpd = await socrata(
    `https://data.cityofnewyork.us/resource/wvxf-dwi5.json?$where=${encodeURIComponent(hpdWhere)}&$order=inspectiondate%20DESC&$limit=300`,
  );
  if (hpd) {
    const open = hpd.filter((r) => (r.violationstatus ?? "").toLowerCase() === "open").length;
    const classC = hpd.filter((r) => r.class === "C").length;
    out.push({
      source: "NYC HPD housing code violations",
      sourceUrl: "https://data.cityofnewyork.us/Housing-Development/Housing-Maintenance-Code-Violations/wvxf-dwi5",
      found: hpd.length > 0,
      total: hpd.length,
      open,
      lines: [
        ...(classC ? [`${classC} are Class C (immediately hazardous)`] : []),
        ...hpd.slice(0, 6).map((r) => `${day(r.inspectiondate)}, class ${r.class ?? "?"}: ${trim(r.novdescription)}`),
      ],
    });
  }

  const since = new Date(Date.now() - 3 * 365 * 864e5).toISOString().slice(0, 19);
  const heatWhere = `incident_zip='${q(place.zip)}' AND upper(incident_address) like '${q(number)} %${q(streetKey)}%' AND complaint_type='HEAT/HOT WATER' AND created_date > '${since}'`;
  const heat = await socrata(
    `https://data.cityofnewyork.us/resource/erm2-nwe9.json?$where=${encodeURIComponent(heatWhere)}&$order=created_date%20DESC&$limit=500`,
  );
  if (heat) {
    out.push({
      source: "NYC 311 heat and hot water complaints (last 3 years)",
      sourceUrl: "https://data.cityofnewyork.us/Social-Services/311-Service-Requests-from-2010-to-Present/erm2-nwe9",
      found: heat.length > 0,
      total: heat.length,
      lines: heat.slice(0, 4).map((r) => `${day(r.created_date)}: ${r.descriptor ?? "heat/hot water"} (${(r.status ?? "").toLowerCase()})`),
    });
  }
  // Who registered the building with HPD: owner and managing agent.
  const regWhere = `zip='${q(place.zip)}' AND housenumber='${q(number)}' AND upper(streetname) like '%${q(streetKey)}%'`;
  const reg = await socrata(
    `https://data.cityofnewyork.us/resource/tesw-yqqr.json?$where=${encodeURIComponent(regWhere)}&$order=lastregistrationdate%20DESC&$limit=1`,
  );
  const regId = reg?.[0]?.registrationid;
  if (regId) {
    const contacts = await socrata(
      `https://data.cityofnewyork.us/resource/feu5-w2e2.json?registrationid=${encodeURIComponent(regId)}&$limit=50`,
    );
    const role: Record<string, string> = {
      CorporateOwner: "Owner (company)",
      IndividualOwner: "Owner",
      HeadOfficer: "Head officer",
      Agent: "Managing agent",
      SiteManager: "Site manager",
    };
    const lines = (contacts ?? [])
      .filter((c) => role[c.type])
      .map((c) => `${role[c.type]}: ${c.corporationname || [c.firstname, c.lastname].filter(Boolean).join(" ") || "name not listed"}`);
    if (lines.length) {
      out.push({
        source: "HPD building registration",
        sourceUrl: "https://hpdonline.nyc.gov/hpdonline/",
        found: true,
        total: lines.length,
        lines: [...new Set(lines)].slice(0, 6),
        kind: "list",
      });
    }
  }
  return out;
}

async function sfRecords(number: string, streetKey: string): Promise<RecordsSummary[]> {
  const rows = await socrata(
    `https://data.sfgov.org/resource/gm2e-bten.json?$q=${encodeURIComponent(`${number} ${streetKey}`)}&$limit=200`,
  );
  if (!rows) return [];
  // Field names differ across DBI exports, so match loosely and keep rows at this street number.
  const hits = rows.filter((r) =>
    Object.entries(r).some(([k, v]) => /street|address/i.test(k) && typeof v === "string" && v.toUpperCase().includes(streetKey)) &&
    Object.values(r).some((v) => typeof v === "string" && v.trim().toUpperCase() === number),
  );
  const pick = (r: Record<string, string>, re: RegExp) => Object.entries(r).find(([k]) => re.test(k))?.[1];
  const open = hits.filter((r) => /open|active/i.test(pick(r, /status/i) ?? "")).length;
  return [
    {
      source: "SF Department of Building Inspection complaints",
      sourceUrl: "https://data.sfgov.org/Housing-and-Buildings/Department-of-Building-Inspection-Complaints-All-Divisions/gm2e-bten",
      found: hits.length > 0,
      total: hits.length,
      open,
      lines: hits
        .slice(0, 6)
        .map((r) => `${day(pick(r, /date/i))}: ${trim(pick(r, /description|complaint/i) ?? "complaint on file")}`),
    },
  ];
}

export async function lookupBuilding(place: Place, address: string): Promise<RecordsSummary[]> {
  const parsed = parseAddress(address);
  if (!parsed) return [];
  return place.city === "nyc"
    ? nycRecords(place, parsed.number, parsed.streetKey)
    : sfRecords(parsed.number, parsed.streetKey);
}
