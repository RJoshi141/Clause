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

export const ISSUES: { id: IssueId; label: string }[] = [
  { id: "heat", label: "No heat or hot water" },
  { id: "repairs", label: "Repairs not done" },
  { id: "pests", label: "Mold or pests" },
  { id: "deposit", label: "Security deposit" },
  { id: "rent-increase", label: "Rent increase" },
  { id: "eviction", label: "Eviction notice" },
  { id: "entry", label: "Landlord entering" },
  { id: "other", label: "Something else" },
];

export function issueLabel(id: IssueId): string {
  return ISSUES.find((i) => i.id === id)?.label ?? "Something else";
}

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
- Small claims: individuals can sue for up to $12,500.`,
  nyc: `New York City baseline (verify for changes):
- Heat season Oct 1–May 31. 6 a.m.–10 p.m.: if it's below 55°F outside, inside must be at least 68°F. 10 p.m.–6 a.m.: inside must be at least 62°F regardless. Hot water at 120°F all year (NYC Admin Code §§27-2029, 27-2031).
- Report to 311; HPD inspects and issues violations. Tenants can start an HP action in Housing Court to get an order for repairs.
- Real Property Law §235-b warranty of habitability (can't be waived); §223-b retaliation; §238-a late fees capped at $50 or 5% of monthly rent (whichever is less), only after rent is 5+ days late.
- General Obligations Law §7-108: deposit capped at one month's rent; returned with an itemized statement within 14 days of move-out. §5-321: lease clauses exempting the landlord from liability for its own negligence are void.
- Rent-stabilized units: increases set by the Rent Guidelines Board; complaints to HCR (Homes and Community Renewal).
- Small claims in NYC Civil Court: up to $10,000.`,
};
