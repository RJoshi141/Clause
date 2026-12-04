import type { Result } from "./types";
import { resolvePlace } from "./places";

/**
 * Two worked sample cases for demos. The tenants, landlords and buildings are
 * invented; the law and official links are real. Shown with a "Sample case" label.
 */

const leg = {
  ca: (s: string) => `https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CIV&sectionNum=${s}`,
  rpl: (s: string) => `https://www.nysenate.gov/legislation/laws/RPP/${s}`,
  gol: (s: string) => `https://www.nysenate.gov/legislation/laws/GOB/${s}`,
};

export const SAMPLES: Record<"nyc" | "sf", Result> = {
  nyc: {
    sample: true,
    checkedAt: new Date().toISOString(),
    intake: {
      zip: "11216",
      address: "418 Halsey Example St",
      unit: "Apt 3R",
      issue: "conditions",
      details:
        "The radiators have been cold most nights since November 18. It gets down to about 58 in the bedroom. I texted the super twice and he said the boiler is 'being looked at.'",
      startedOn: "2026-11-18",
      contacted: "verbally",
      questions: ["Can I have a guest stay for 5 days?", "What would it cost to break my lease today?"],
      facts: { leaseStart: "2026-08-01", leaseEnd: "2027-07-31", rentNow: "$2,650", rentStart: "$2,650", deposit: "$5,300", originalTenant: "yes" },
    },
    place: resolvePlace("11216")!,
    caseFile: {
      hasLease: true,
      tenant: "Jordan Reyes",
      landlord: "Halsey Example Holdings LLC",
      address: "418 Halsey Example St, Brooklyn, NY 11216",
      unit: "3R",
      rent: "$2,650 / month",
      deposit: "$5,300",
      leaseStart: "Aug 1, 2026",
      leaseEnd: "Jul 31, 2027",
      leaseType: "12-month fixed term",
      rentRegulation: "Not stated in the lease",
      conditions: ["Thermometer on the bedroom wall reads 58°F"],
      clauses: [
        {
          title: "Heat interruptions",
          quote:
            "Landlord shall not be liable for any interruption or failure of heat, hot water, or other services, howsoever caused.",
          topic: "Services",
          concern: "conflict",
          note: "Tries to excuse the landlord from providing heat, which New York law doesn't allow.",
        },
        {
          title: "Late fee",
          quote: "Rent received after the 3rd day of the month shall incur a late charge of $100.",
          topic: "Fees",
          concern: "conflict",
          note: "Higher and earlier than New York's late-fee limit.",
        },
        {
          title: "Security deposit",
          quote: "Tenant shall deposit the sum of $5,300 as security for the faithful performance of this Lease.",
          topic: "Deposit",
          concern: "conflict",
          note: "That's two months' rent. New York caps deposits at one month.",
        },
        {
          title: "Repairs",
          quote: "Tenant shall promptly notify Landlord in writing of any condition requiring repair.",
          topic: "Repairs",
          concern: "review",
          note: "Asks for written notice. A text to the super may not count, so put it in writing.",
        },
      ],
    },
    records: [
      {
        source: "NYC HPD housing code violations",
        sourceUrl: "https://data.cityofnewyork.us/Housing-Development/Housing-Maintenance-Code-Violations/wvxf-dwi5",
        found: true,
        total: 23,
        open: 9,
        lines: [
          "4 are Class C (immediately hazardous)",
          "2026-01-14, class C: inadequate heat, apartments 2F, 3R, 4R",
          "2025-12-02, class C: no hot water, entire building",
          "2025-10-21, class B: repair broken radiator valve, apartment 3R",
        ],
      },
      {
        source: "NYC 311 heat and hot water complaints (last 3 years)",
        sourceUrl: "https://data.cityofnewyork.us/Social-Services/311-Service-Requests-from-2010-to-Present/erm2-nwe9",
        found: true,
        total: 31,
        lines: ["2026-11-24: apartment only (open)", "2026-11-20: entire building (closed)"],
      },
      {
        source: "HPD building registration",
        sourceUrl: "https://hpdonline.nyc.gov/hpdonline/",
        found: true,
        total: 2,
        kind: "list",
        lines: ["Owner (company): Halsey Example Holdings LLC", "Managing agent: Example Property Management"],
      },
    ],
    brief: {
      headline: "Your landlord is breaking NYC's heat law, and the lease can't excuse it.",
      summary:
        "Your apartment must stay at 62°F or warmer overnight, and you're at 58°F. Report it to 311 tonight and put your complaint in writing.",
      rights: [
        {
          title: "Heat at night, all season",
          plain:
            "From October 1 to May 31, your apartment must be at least 62°F between 10 p.m. and 6 a.m., whatever the weather outside. During the day it must be at least 68°F when it's below 55°F outside.",
          why: "You're measuring about 58°F at night in late November.",
          strength: "clear",
          citation: {
            label: "NYC Admin. Code §27-2029 (HPD heat rules)",
            url: "https://www.nyc.gov/site/hpd/services-and-information/heat-and-hot-water.page",
          },
        },
        {
          title: "A livable home, no matter what the lease says",
          plain:
            "Every residential lease includes a promise that the apartment is fit to live in. You can't sign this away, and you may be able to get part of your rent back for the cold days.",
          why: "The lease clause about heat interruptions doesn't override this.",
          strength: "clear",
          citation: { label: "NY Real Property Law §235-b", url: leg.rpl("235-B") },
        },
        {
          title: "Protection from retaliation",
          plain:
            "Your landlord can't raise your rent, refuse to renew, or try to evict you because you complained to them, to 311 or to a court.",
          why: "You're about to make formal complaints.",
          strength: "clear",
          citation: { label: "NY Real Property Law §223-b", url: leg.rpl("223-B") },
        },
        {
          title: "Part of your deposit back",
          plain:
            "Landlords can collect at most one month's rent as a deposit. You paid two, so you can ask for the extra $2,650 back now.",
          why: "Your lease shows a $5,300 deposit on $2,650 rent.",
          strength: "clear",
          citation: { label: "NY General Obligations Law §7-108", url: leg.gol("7-108") },
        },
        {
          title: "Rent stabilization protections",
          plain:
            "Many older Brooklyn buildings are rent-stabilized, which adds limits on increases and stronger renewal rights. Your lease doesn't say either way.",
          why: "It's worth checking. It changes your renewal and rent increase options.",
          strength: "depends",
          citation: { label: "NYS Homes and Community Renewal", url: "https://hcr.ny.gov/rent-administration" },
        },
      ],
      leaseFlags: [
        {
          clause: "Heat interruptions",
          quote: "Landlord shall not be liable for any interruption or failure of heat, hot water, or other services, howsoever caused.",
          problem:
            "Void. A lease can't waive the warranty of habitability, and clauses that excuse a landlord's own negligence aren't enforceable.",
          citation: { label: "RPL §235-b; GOL §5-321", url: leg.gol("5-321") },
        },
        {
          clause: "Late fee",
          quote: "Rent received after the 3rd day of the month shall incur a late charge of $100.",
          problem:
            "Too high and too early. The most a landlord can charge is $50 or 5% of rent, whichever is less, and only once rent is more than 5 days late.",
          citation: { label: "NY Real Property Law §238-a", url: leg.rpl("238-A") },
        },
        {
          clause: "Security deposit",
          quote: "Tenant shall deposit the sum of $5,300 as security…",
          problem: "Over the legal limit of one month's rent.",
          citation: { label: "NY General Obligations Law §7-108", url: leg.gol("7-108") },
        },
      ],
      building: {
        summary:
          "This building has a pattern: 31 heat complaints to 311 in three years and 9 open HPD violations, including Class C heat violations last winter. That history supports your case.",
        signals: [
          { label: "9 open HPD violations", detail: "Including Class C heat and hot water violations in Dec 2025 and Jan 2026.", kind: "record" },
          { label: "31 heat complaints since 2023", detail: "Several neighbors reported building-wide outages.", kind: "record" },
          { label: "Tenant reviews mention winter outages", detail: "Anecdotal: two reviews describe weeks without heat and a slow super.", kind: "review" },
        ],
      },
      options: [
        {
          name: "311 complaint and HPD inspection",
          when: "Now, every night it's under 62°F.",
          outcome: "HPD calls the landlord, can inspect, issue violations, and in emergencies make repairs and bill the owner.",
          effort: "Free, takes 5 minutes. Get the complaint number each time.",
          url: "https://portal.311.nyc.gov/",
        },
        {
          name: "HP action in Housing Court",
          when: "If heat isn't reliably fixed after you've complained.",
          outcome: "A court order requiring repairs, and possible penalties against the landlord.",
          effort: "Low filing fee, often waivable. Bring photos, your temperature log, 311 numbers and letters.",
          url: "https://www.nycourts.gov/courts/nyc/housing/hpactions.shtml",
        },
        {
          name: "Small claims for overcharges",
          when: "To recover the extra deposit or late fees if the landlord won't return them.",
          outcome: "A judgment for money up to $10,000.",
          effort: "Small filing fee; hearings in the evening in some boroughs.",
          url: "https://www.nycourts.gov/courts/nyc/smallclaims/",
        },
      ],
      steps: [
        { title: "Call 311 tonight", detail: "Report no heat for apartment 3R. Write down the complaint number.", when: "Today" },
        {
          title: "Start a temperature log",
          detail: "Note the inside temperature, outside temperature and time, morning and night. Take a photo of the thermometer.",
          when: "Starting today",
        },
        {
          title: "Send the letter below",
          detail: "Email it and send a copy by certified mail. Your lease asks for written notice, so this closes that gap.",
          when: "Within 2 days",
        },
        {
          title: "Check if you're rent-stabilized",
          detail: "Request your rent history from HCR. It's free and changes what protections you have.",
          when: "This week",
        },
        {
          title: "File an HP action if it continues",
          detail: "If you're still cold after a week, file in Kings County Housing Court. Bring your log and complaint numbers.",
          when: "If not fixed in 7 days",
        },
      ],
      contacts: [
        { name: "NYC 311", helpsWith: "Heat complaints and HPD inspections", phone: "311", url: "https://portal.311.nyc.gov/" },
        { name: "NYC Tenant Helpline", helpsWith: "Free legal advice, and Right to Counsel screening if you face eviction", phone: "311" },
        { name: "Met Council on Housing", helpsWith: "Tenant hotline and organizing help", url: "https://www.metcouncilonhousing.org" },
      ],
      complaint:
        "No heat at night in apartment 3R, 418 Halsey Example St, Brooklyn 11216, since November 18, 2026. Indoor temperature measured around 58°F overnight. The superintendent was told and it has not been fixed.",
      answers: [
        {
          question: "Can I have a guest stay for 5 days?",
          verdict: "yes",
          answer: "Short guest stays are fine. New York law also lets you live with immediate family plus one more person, whatever the lease says.",
          citation: { label: "NY Real Property Law §235-f", url: leg.rpl("235-F") },
        },
        {
          question: "What would it cost to break my lease today?",
          verdict: "depends",
          answer:
            "Worst case about $21,200 (8 months left at $2,650), but your landlord must try to re-rent, and you only owe rent until someone moves in. Give written notice and offer to help find a replacement.",
          citation: { label: "NY Real Property Law §227-e", url: leg.rpl("227-E") },
        },
      ],
      letter: `[Date]

Halsey Example Holdings LLC
[Landlord address]

Re: No heat, 418 Halsey Example St, Apt 3R

Dear Halsey Example Holdings,

Since November 18, 2026, the heat in my apartment has repeatedly failed at night. I have measured indoor temperatures of about 58°F. NYC Admin. Code §27-2029 requires at least 62°F between 10 p.m. and 6 a.m. during heat season.

I told the superintendent about this on [dates]. Please restore reliable heat within 24 hours and confirm in writing when the repair is done.

My lease requires a $5,300 security deposit, two months' rent. NY General Obligations Law §7-108 limits deposits to one month's rent. Please return the $2,650 excess within 14 days.

I have reported the heat problem to 311 (complaint #[number]). I am keeping a temperature log.

Sincerely,
Jordan Reyes`,
      sources: [
        { title: "HPD: Heat and hot water", url: "https://www.nyc.gov/site/hpd/services-and-information/heat-and-hot-water.page" },
        { title: "NY Real Property Law §235-b", url: leg.rpl("235-B") },
        { title: "NY General Obligations Law §7-108", url: leg.gol("7-108") },
        { title: "NYC Housing Court: HP actions", url: "https://www.nycourts.gov/courts/nyc/housing/hpactions.shtml" },
      ],
    },
  },

  sf: {
    sample: true,
    checkedAt: new Date().toISOString(),
    intake: {
      zip: "94110",
      address: "2290 Example Ave",
      unit: "Unit 4",
      issue: "mold",
      details:
        "Our bathroom ceiling has leaked for six weeks and there's black mold spreading around the vent. The property manager keeps saying someone will come 'next week.'",
      startedOn: "2026-10-20",
      contacted: "in-writing",
      questions: ["Can I sublet my apartment on Airbnb?"],
      facts: { leaseStart: "2025-03-01", monthToMonth: true, rentNow: "$3,400", rentStart: "$3,200", deposit: "$3,400", originalTenant: "yes" },
    },
    place: resolvePlace("94110")!,
    caseFile: {
      hasLease: true,
      tenant: "Sam Okafor",
      landlord: "Mission Example Properties",
      address: "2290 Example Ave, San Francisco, CA 94110",
      unit: "4",
      rent: "$3,400 / month",
      deposit: "$3,400",
      leaseStart: "Mar 1, 2025",
      leaseEnd: "Month-to-month after Feb 28, 2026",
      leaseType: "Month-to-month",
      rentRegulation: "Building built 1924, likely covered by SF rent control",
      conditions: ["Water stain about 2 feet wide on the bathroom ceiling", "Black mold spreading around the exhaust vent"],
      clauses: [
        {
          title: "Waiver of repair remedies",
          quote: "Tenant waives any right to make repairs and deduct the cost from rent, or to withhold rent for any reason.",
          topic: "Repairs",
          concern: "conflict",
          note: "California voids lease waivers of these rights.",
        },
        {
          title: "Late fee",
          quote: "A late charge of $150 shall be due for any rent received after the 1st.",
          topic: "Fees",
          concern: "review",
          note: "California only enforces late fees that reasonably estimate the landlord's real cost.",
        },
        {
          title: "Landlord entry",
          quote: "Landlord may enter the premises at any time for inspection or repairs.",
          topic: "Entry",
          concern: "conflict",
          note: "California requires written notice, usually 24 hours, except in emergencies.",
        },
      ],
    },
    records: [
      {
        source: "SF Department of Building Inspection complaints",
        sourceUrl: "https://data.sfgov.org/Housing-and-Buildings/Department-of-Building-Inspection-Complaints-All-Divisions/gm2e-bten",
        found: true,
        total: 5,
        open: 1,
        lines: ["2026-02-09: water leak from unit above, mold in bathroom", "2024-11-18: no heat in unit 2"],
      },
    ],
    brief: {
      headline: "Your unit is legally substandard, and you have real leverage.",
      summary:
        "Visible mold and leaks are habitability problems, and your lease can't waive your remedies. Ask DBI to inspect: only an inspector can order the repair.",
      rights: [
        {
          title: "A unit that's fit to live in",
          plain: "Your landlord has to keep the unit weatherproof and free of conditions like leaks and visible mold.",
          why: "Six weeks of leaking and mold spreading around the vent qualify.",
          strength: "clear",
          citation: { label: "CA Civil Code §1941.1; Health & Safety Code §17920.3", url: leg.ca("1941.1") },
        },
        {
          title: "Repair and deduct",
          plain:
            "After written notice and a reasonable wait, you can pay for the repair yourself and deduct it from rent, up to one month's rent, twice in 12 months.",
          why: "You've given written notice. The lease waiver doesn't stop this.",
          strength: "likely",
          citation: { label: "CA Civil Code §§1942, 1942.1", url: leg.ca("1942") },
        },
        {
          title: "A rent reduction for lost services",
          plain:
            "The Rent Board can lower your rent for the period your landlord didn't keep up repairs. It can't order the repair itself.",
          why: "Your unit is likely under SF rent control, and repairs are a housing service.",
          strength: "likely",
          citation: { label: "SF Rent Board: decreased housing services", url: "https://www.sf.gov/request-rent-reduction-decreased-housing-services" },
        },
        {
          title: "Protection from retaliation",
          plain: "Your landlord can't raise rent, cut services, or try to evict you for complaining or calling an inspector.",
          why: "You're about to involve the city.",
          strength: "clear",
          citation: { label: "CA Civil Code §1942.5", url: leg.ca("1942.5") },
        },
      ],
      leaseFlags: [
        {
          clause: "Waiver of repair remedies",
          quote: "Tenant waives any right to make repairs and deduct the cost from rent…",
          problem: "Void. California doesn't let a lease take away repair-and-deduct or habitability rights.",
          citation: { label: "CA Civil Code §1942.1", url: leg.ca("1942.1") },
        },
        {
          clause: "Landlord entry",
          quote: "Landlord may enter the premises at any time…",
          problem: "Not enforceable as written. Outside emergencies, the landlord needs to give reasonable written notice, presumed to be 24 hours.",
          citation: { label: "CA Civil Code §1954", url: leg.ca("1954") },
        },
        {
          clause: "Late fee",
          quote: "A late charge of $150 shall be due for any rent received after the 1st.",
          problem: "May not hold up. A flat fee that isn't a fair estimate of the landlord's actual cost can be struck down.",
          citation: { label: "CA Civil Code §1671", url: leg.ca("1671") },
        },
      ],
      building: {
        summary:
          "DBI has a complaint from February about a leak and mold in a bathroom here. A repeat problem strengthens a petition.",
        signals: [
          { label: "1 open DBI complaint", detail: "Feb 2026: water leak from unit above, mold in bathroom.", kind: "record" },
          { label: "Past heat complaint", detail: "Nov 2024: no heat reported in unit 2.", kind: "record" },
        ],
      },
      options: [
        {
          name: "DBI housing inspection",
          when: "Now. It's the only route that can order the repair.",
          outcome: "An inspector can issue a Notice of Violation with a deadline to fix it.",
          effort: "Free. File online or through 311. Have photos ready.",
          url: "https://www.sf.gov/departments/department-building-inspection",
        },
        {
          name: "Rent Board petition",
          when: "If repairs drag on, or to recover rent for the weeks it wasn't fixed.",
          outcome: "A rent reduction, which can go back up to a year before you file.",
          effort: "Free. Form A plus photos, letters and dates. A hearing usually follows.",
          url: "https://sf.gov/tenant-petitions",
        },
        {
          name: "Small claims court",
          when: "To recover costs, like damaged belongings or a repair you paid for.",
          outcome: "A judgment for up to $12,500.",
          effort: "Filing fee is usually $30–$75; no lawyers needed.",
          url: "https://selfhelp.courts.ca.gov/small-claims-california",
        },
      ],
      steps: [
        { title: "Document everything", detail: "Photos and video of the leak and mold, with dates. Keep the property manager's replies.", when: "Today" },
        { title: "Send a second written notice", detail: "Use the letter below. Name a firm date, and say you'll contact city inspectors if it's not fixed.", when: "Today" },
        { title: "Request a DBI inspection", detail: "File a housing complaint for the leak and mold. Ask for the complaint number.", when: "This week" },
        { title: "File a Rent Board petition", detail: "If it's still not fixed, petition for decreased housing services with your evidence.", when: "If not fixed in 14 days" },
      ],
      contacts: [
        { name: "SF Rent Board", helpsWith: "Petitions and counseling on rent control", url: "https://sf.gov/departments/rent-board" },
        { name: "SF Tenants Union", helpsWith: "Free tenant counseling", url: "https://sftu.org" },
        { name: "Housing Rights Committee of SF", helpsWith: "Counseling and help with repair problems", url: "https://www.hrcsf.org" },
        { name: "SF 311", helpsWith: "Routing building complaints to DBI", phone: "311" },
      ],
      complaint:
        "Ongoing water leak from the bathroom ceiling and spreading black mold around the exhaust vent at 2290 Example Ave, Unit 4, San Francisco 94110, since October 20, 2026. The property manager was notified in writing and has not made repairs.",
      answers: [
        {
          question: "Can I sublet my apartment on Airbnb?",
          verdict: "depends",
          answer:
            "Probably not. SF hosts must register with the city and the unit must be their primary residence, and your lease may forbid subletting; an unapproved sublet can be grounds for eviction.",
          citation: { label: "SF Admin. Code ch. 41A (short-term rentals)" },
        },
      ],
      letter: `[Date]

Mission Example Properties
[Address]

Re: Second notice, leak and mold, 2290 Example Ave, Unit 4

Dear Property Manager,

I first notified you in writing on [date] that the bathroom ceiling in Unit 4 is leaking and that mold is growing around the vent. Six weeks later, it has not been repaired.

Under California Civil Code §1941.1, you are required to keep the unit weatherproof and free of conditions like this. Please complete the repair, including fixing the source of the leak and removing the mold, by [date, 7 days from today].

If the work is not done by then, I will request an inspection from the San Francisco Department of Building Inspection and consider a petition to the Rent Board for decreased housing services.

Sincerely,
Sam Okafor`,
      sources: [
        { title: "SF: Handling repair problems", url: "https://www.sf.gov/information--handling-repair-problems" },
        { title: "SF Rent Board: Tenant petitions", url: "https://sf.gov/tenant-petitions" },
        { title: "CA Civil Code §1941.1", url: leg.ca("1941.1") },
        { title: "CA Civil Code §1942", url: leg.ca("1942") },
      ],
    },
  },
};
