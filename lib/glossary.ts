import type { City } from "./types";

/**
 * Plain-language definitions for the terms a brief uses most. Shown inline
 * as tap-to-explain terms so renters learn the vocabulary as they read.
 */
type Glossary = Record<string, string>;

const SHARED: Glossary = {
  "small claims":
    "A simpler court for money disputes. No lawyer needed, filing fees are low, and a judge usually decides the same day.",
  retaliation:
    "When a landlord punishes you for asserting your rights, for example by raising rent or starting an eviction after you complain. It's illegal in both cities.",
  "warranty of habitability":
    "A promise built into every residential lease that your home is safe and livable. You can't sign it away.",
  habitability:
    "Whether a home is safe and livable: working heat, water, no serious leaks, pests or mold. Landlords are legally required to maintain it.",
  "security deposit": "Money you pay up front that the landlord holds to cover unpaid rent or damage beyond normal wear.",
};

const NYC: Glossary = {
  "HP action":
    "A case you file in Housing Court to make your landlord do repairs. Filing fees are low and often waived.",
  "Housing Court":
    "The part of NYC Civil Court that handles landlord–tenant cases, including repairs and evictions.",
  HPD: "NYC Housing Preservation and Development. The city agency that inspects apartments and issues violations to landlords.",
  HCR: "NYS Homes and Community Renewal. The state agency that oversees rent-stabilized apartments.",
  "rent-stabilized":
    "A protected status for many NYC apartments in older buildings. It limits rent increases and gives you the right to renew your lease.",
  "rent stabilization":
    "A protected status for many NYC apartments in older buildings. It limits rent increases and gives you the right to renew your lease.",
  "Class C": "HPD's most serious violation level: immediately hazardous, like no heat or hot water. Landlords get 24 hours to fix it.",
  "Right to Counsel":
    "A NYC program that gives free lawyers to eligible tenants facing eviction in Housing Court.",
  "311": "NYC's non-emergency line and website. Heat and repair complaints go to HPD through 311.",
};

const SF: Glossary = {
  DBI: "SF Department of Building Inspection. Its inspectors can cite your landlord and order repairs.",
  "Rent Board":
    "The SF agency that runs rent control. It can lower your rent when services are cut, but can't order repairs.",
  "decrease in housing services":
    "When your landlord takes away or stops maintaining something you pay for, like heat or repairs. The Rent Board can lower your rent for it.",
  "decreased housing services":
    "When your landlord takes away or stops maintaining something you pay for, like heat or repairs. The Rent Board can lower your rent for it.",
  "repair and deduct":
    "After written notice and a reasonable wait, you can pay for a needed repair and subtract it from rent, up to one month's rent, twice a year.",
  "rent control":
    "In SF, most units in buildings built before mid-1979 have limits on yearly rent increases and protections against eviction.",
  "Notice of Violation": "An official order from a city inspector telling the landlord what to fix and by when.",
  "just cause":
    "A legal reason a landlord must have to evict, like unpaid rent. Most SF tenants can't be evicted without one.",
};

export function glossaryFor(city: City): Glossary {
  return { ...SHARED, ...(city === "nyc" ? NYC : SF) };
}

export function termMatcher(glossary: Glossary): RegExp {
  const keys = Object.keys(glossary).sort((a, b) => b.length - a.length);
  const escaped = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`\\b(${escaped.join("|")})\\b`, "gi");
}
