import type { City, IssueId, Place } from "./types";

const SF: Record<string, string> = {
  "94102": "Tenderloin & Hayes Valley",
  "94103": "SoMa",
  "94104": "Financial District",
  "94105": "Rincon Hill & East Cut",
  "94107": "Potrero Hill & Dogpatch",
  "94108": "Chinatown & Nob Hill",
  "94109": "Nob Hill, Russian Hill & Polk Gulch",
  "94110": "Mission & Bernal Heights",
  "94111": "Financial District & Embarcadero",
  "94112": "Excelsior & Ingleside",
  "94114": "Castro & Noe Valley",
  "94115": "Western Addition & Pacific Heights",
  "94116": "Parkside & Outer Sunset",
  "94117": "Haight-Ashbury & Cole Valley",
  "94118": "Inner Richmond",
  "94121": "Outer Richmond",
  "94122": "Inner Sunset",
  "94123": "Marina & Cow Hollow",
  "94124": "Bayview & Hunters Point",
  "94127": "West Portal & St. Francis Wood",
  "94129": "Presidio",
  "94130": "Treasure Island",
  "94131": "Glen Park & Twin Peaks",
  "94132": "Lakeshore & Stonestown",
  "94133": "North Beach & Telegraph Hill",
  "94134": "Visitacion Valley & Portola",
  "94158": "Mission Bay",
};

const NYC: Record<string, string> = {
  // Manhattan
  "10001": "Chelsea & Hudson Yards",
  "10002": "Lower East Side & Chinatown",
  "10003": "East Village & Union Square",
  "10009": "East Village & Alphabet City",
  "10010": "Gramercy & Flatiron",
  "10011": "Chelsea",
  "10012": "SoHo & Greenwich Village",
  "10013": "Tribeca & SoHo",
  "10014": "West Village",
  "10016": "Murray Hill & Kips Bay",
  "10019": "Hell's Kitchen",
  "10021": "Upper East Side",
  "10023": "Upper West Side",
  "10024": "Upper West Side",
  "10025": "Upper West Side & Manhattan Valley",
  "10026": "Harlem",
  "10027": "Harlem & Morningside Heights",
  "10028": "Upper East Side & Yorkville",
  "10029": "East Harlem",
  "10030": "Harlem",
  "10031": "Hamilton Heights",
  "10032": "Washington Heights",
  "10033": "Washington Heights",
  "10034": "Inwood",
  "10040": "Washington Heights & Inwood",
  // Brooklyn
  "11201": "Brooklyn Heights & DUMBO",
  "11205": "Fort Greene & Clinton Hill",
  "11206": "Williamsburg & Bed-Stuy",
  "11207": "East New York",
  "11211": "Williamsburg",
  "11213": "Crown Heights",
  "11215": "Park Slope",
  "11216": "Bed-Stuy & Crown Heights",
  "11217": "Boerum Hill & Park Slope",
  "11218": "Kensington & Windsor Terrace",
  "11220": "Sunset Park",
  "11221": "Bushwick & Bed-Stuy",
  "11222": "Greenpoint",
  "11225": "Prospect Lefferts Gardens",
  "11226": "Flatbush",
  "11231": "Carroll Gardens & Red Hook",
  "11233": "Bed-Stuy & Ocean Hill",
  "11237": "Bushwick",
  "11238": "Prospect Heights",
  // Queens
  "11101": "Long Island City",
  "11102": "Astoria",
  "11103": "Astoria",
  "11105": "Astoria & Ditmars",
  "11106": "Astoria",
  "11354": "Flushing",
  "11355": "Flushing",
  "11372": "Jackson Heights",
  "11373": "Elmhurst",
  "11375": "Forest Hills",
  "11377": "Woodside & Sunnyside",
  "11385": "Ridgewood",
  // Bronx
  "10451": "Mott Haven & Concourse",
  "10452": "Highbridge",
  "10453": "Morris Heights",
  "10454": "Mott Haven",
  "10458": "Fordham & Belmont",
  "10463": "Kingsbridge & Riverdale",
  "10467": "Norwood",
  // Staten Island
  "10301": "St. George",
};

function nycBorough(n: number): string | null {
  if (n >= 10001 && n <= 10282) return "Manhattan";
  if (n >= 10301 && n <= 10314) return "Staten Island";
  if (n >= 10451 && n <= 10475) return "Bronx";
  if (n >= 11201 && n <= 11256) return "Brooklyn";
  if ((n >= 11004 && n <= 11005) || (n >= 11101 && n <= 11120) || (n >= 11351 && n <= 11697))
    return "Queens";
  return null;
}

export function resolvePlace(rawZip: string): Place | null {
  const zip = rawZip.trim().slice(0, 5);
  if (!/^\d{5}$/.test(zip)) return null;
  if (SF[zip]) {
    return { zip, city: "sf", cityName: "San Francisco", state: "CA", neighborhood: SF[zip] };
  }
  const borough = nycBorough(Number(zip));
  if (borough) {
    return {
      zip,
      city: "nyc",
      cityName: "New York City",
      state: "NY",
      borough,
      neighborhood: NYC[zip] ?? borough,
    };
  }
  return null;
}

export function placeLabel(p: Place): string {
  if (p.city === "nyc") {
    return p.neighborhood === p.borough
      ? `${p.borough}, New York`
      : `${p.neighborhood}, ${p.borough}`;
  }
  return `${p.neighborhood}, San Francisco`;
}

export const ISSUES: { id: IssueId; label: string; hint: string }[] = [
  { id: "conditions", label: "Something's broken or unsafe", hint: "Heat, leaks, repairs, pests" },
  { id: "mold", label: "There's mold", hint: "Damp, smell, visible growth" },
  { id: "deposit", label: "I want my deposit back", hint: "Moving out or already gone" },
  { id: "eviction", label: "I'm being evicted", hint: "A notice or court papers" },
  { id: "cant-pay", label: "I can't pay my rent", hint: "Short on rent this month" },
  { id: "harassment", label: "I'm being harassed", hint: "By my landlord or a neighbor" },
  { id: "noise", label: "Someone complained about me", hint: "A noise or nuisance complaint" },
  { id: "esa", label: "I want an emotional support animal", hint: "Even with a no-pets lease" },
  { id: "rent-increase", label: "My rent went up", hint: "Is the increase legal?" },
  { id: "landlord", label: "What's the dirt on my landlord?", hint: "Owner, violations, reviews" },
  { id: "not-sure", label: "I'm not sure what to do next", hint: "Check my lease and options" },
];

export function issueLabel(id: IssueId): string {
  return ISSUES.find((i) => i.id === id)?.label ?? "General question";
}

export const SUGGESTED_QUESTIONS = [
  "Can I have a guest stay for 5 days?",
  "Can I sublet my apartment on Airbnb?",
  "What would it cost to break my lease today?",
];

/** Where tenants can look things up or file, by city. */
export const CITY_LINKS: Record<City, { lookup: { label: string; detail: string; url: string }[]; file: { label: string; detail: string; url: string }[] }> = {
  nyc: {
    lookup: [
      { label: "HPD Online", detail: "Violations, complaints, and who registered the building", url: "https://hpdonline.nyc.gov/hpdonline/" },
      { label: "ACRIS", detail: "Who legally owns it, and mortgage or foreclosure filings", url: "https://a836-acris.nyc.gov/DS/DocumentSearch/Index" },
    ],
    file: [
      { label: "Report to 311", detail: "Heat, repairs, mold and other conditions", url: "https://portal.311.nyc.gov/" },
      { label: "Small claims court", detail: "Money disputes up to $10,000, like a deposit", url: "https://www.nycourts.gov/courts/nyc/smallclaims/" },
    ],
  },
  sf: {
    lookup: [
      { label: "Assessor-Recorder", detail: "Property ownership records", url: "https://www.sfassessor.org/" },
      { label: "DataSF building complaints", detail: "Past complaints to Building Inspection", url: "https://data.sfgov.org/Housing-and-Buildings/Department-of-Building-Inspection-Complaints-All-Divisions/gm2e-bten" },
    ],
    file: [
      { label: "Report a building problem", detail: "Request a city inspection", url: "https://www.sf.gov/report-building-problem" },
      { label: "SF311", detail: "Non-emergency city services", url: "https://www.sf311.org/" },
      { label: "Small claims court", detail: "Money disputes up to $12,500, like a deposit", url: "https://selfhelp.courts.ca.gov/small-claims-california" },
    ],
  },
};

/** Official sources the research step should prefer when researching each city. */
export const OFFICIAL_SOURCES: Record<City, string[]> = {
  sf: [
    "sf.gov (Rent Board, Department of Building Inspection)",
    "codelibrary.amlegal.com (SF Administrative Code ch. 37, SF Housing Code)",
    "leginfo.legislature.ca.gov (California Civil Code)",
    "courts.ca.gov (self-help, small claims)",
    "oag.ca.gov (tenant guides)",
  ],
  nyc: [
    "nyc.gov (HPD, Rent Guidelines Board, 311)",
    "hcr.ny.gov (rent stabilization)",
    "nysenate.gov/legislation (Real Property Law, General Obligations Law)",
    "nycourts.gov (Housing Court, HP actions, small claims)",
    "ag.ny.gov (tenant rights guide)",
  ],
};

/**
 * Checked baseline facts that anchor the research. Live search verifies and extends
 * these with live search; they keep the brief from drifting on well-settled law.
 */
export const GROUNDING: Record<City, string> = {
  sf: `San Francisco baseline (verify for changes):
- SF Housing Code §701: every unit needs permanent heat that can keep habitable rooms at 70°F (3 ft above the floor). If the tenant doesn't control the heat, the landlord must provide it 24 hours a day. Residential hotel rooms: 68°F for 13 hours (5–11 a.m. and 3–10 p.m.). Space heaters don't satisfy the rule.
- DBI (Department of Building Inspection) inspectors can issue a Notice of Violation and order repairs. The Rent Board can lower rent for a decrease in housing services but can't order repairs.
- Rent Board guidance: write to the landlord listing problems; 30 days is reasonable for most repairs, 1–2 days for critical ones like no heat in cold weather.
- California Civil Code §1941.1 (habitability), §1942 (repair-and-deduct, up to one month's rent, twice in 12 months), §1942.1 (lease waivers of these rights are void), §1942.5 (retaliation), §1950.5 (deposits; most landlords limited to one month's rent since July 2024; itemized return within 21 days), §1954 (24-hour written notice to enter), §1671 (late fees must be a reasonable estimate of actual damages).
- SF Rent Ordinance (Admin Code ch. 37): just-cause eviction for most units; Rent Board petitions; annual allowable increases for rent-controlled units.
- Small claims: individuals can sue for up to $12,500.
- Breaking a lease: the landlord must make reasonable efforts to re-rent; the tenant generally owes rent only until a new tenant moves in (Civil Code §1951.2).
- Harassment by a landlord: Civil Code §1940.2; SF Rent Ordinance §37.10B.
- Emotional support animals: reasonable accommodation under the federal Fair Housing Act and California FEHA, even with a no-pets lease.
- Short-term rentals (Airbnb): SF requires registration with the Office of Short-Term Rentals (Admin Code ch. 41A) and the unit must be the host's primary residence; leases often restrict subletting, and an unauthorized sublet can be grounds for eviction.
- Eviction: most tenants are covered by just-cause rules; tenants facing eviction can get free legal representation through the city's right-to-counsel program.`,
  nyc: `New York City baseline (verify for changes):
- Heat season Oct 1–May 31. 6 a.m.–10 p.m.: if it's below 55°F outside, inside must be at least 68°F. 10 p.m.–6 a.m.: inside must be at least 62°F regardless. Hot water at 120°F all year (NYC Admin Code §§27-2029, 27-2031).
- Report to 311; HPD inspects and issues violations. Tenants can start an HP action in Housing Court to get an order for repairs.
- Real Property Law §235-b warranty of habitability (can't be waived); §223-b retaliation; §238-a late fees capped at $50 or 5% of monthly rent (whichever is less), only after rent is 5+ days late.
- General Obligations Law §7-108: deposit capped at one month's rent; returned with an itemized statement within 14 days of move-out. §5-321: lease clauses exempting the landlord from liability for its own negligence are void.
- Rent-stabilized units: increases set by the Rent Guidelines Board; complaints to HCR (Homes and Community Renewal).
- Small claims in NYC Civil Court: up to $10,000.
- Breaking a lease: the landlord must take reasonable steps to re-rent (Real Property Law §227-e); the tenant generally owes rent until it's re-rented.
- Roommates and guests: RPL §235-f lets tenants have immediate family plus one additional occupant; short guest stays are generally allowed.
- Short-term rentals (Airbnb): NYC Local Law 18 requires hosts to register with the Office of Special Enforcement; renting an entire apartment for under 30 days is generally illegal.
- Harassment: NYC Admin Code §27-2004(a)(48) defines landlord harassment; tenants can bring an HP action for harassment.
- Emotional support animals: reasonable accommodation under the federal Fair Housing Act and the NYC Human Rights Law, even with a no-pets lease.
- Eviction: only a court can evict; Right to Counsel gives free lawyers to eligible tenants. Many unregulated units are covered by the 2024 Good Cause Eviction law.
- Can't pay rent: HRA emergency assistance ("One Shot Deal") can cover arrears for eligible tenants.`,
};
