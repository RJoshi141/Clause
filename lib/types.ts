export type City = "sf" | "nyc";

export interface Place {
  zip: string;
  city: City;
  cityName: string;
  state: string;
  neighborhood: string;
  borough?: string;
}

export type IssueId =
  | "conditions"
  | "mold"
  | "deposit"
  | "eviction"
  | "cant-pay"
  | "harassment"
  | "noise"
  | "esa"
  | "rent-increase"
  | "landlord"
  | "not-sure";

export type LandlordContact = "not-yet" | "verbally" | "in-writing";

export interface LeaseFacts {
  tenantName?: string;
  landlord?: string;
  leaseStart?: string;
  leaseEnd?: string;
  monthToMonth?: boolean;
  rentNow?: string;
  rentStart?: string;
  deposit?: string;
  originalTenant?: "yes" | "no" | "unsure";
}

export interface Intake {
  zip: string;
  address: string;
  unit?: string;
  issue: IssueId;
  details: string;
  startedOn?: string;
  contacted: LandlordContact;
  questions: string[];
  facts: LeaseFacts;
}

export type Concern = "ok" | "review" | "conflict";

export interface LeaseClause {
  title: string;
  quote: string;
  topic: string;
  concern: Concern;
  note: string;
}

export interface CaseFile {
  tenant?: string;
  landlord?: string;
  address?: string;
  unit?: string;
  rent?: string;
  deposit?: string;
  leaseStart?: string;
  leaseEnd?: string;
  leaseType?: string;
  rentRegulation?: string;
  clauses: LeaseClause[];
  /** What the tenant's photos show about the unit's condition. */
  conditions: string[];
  hasLease: boolean;
}

export interface Citation {
  label: string;
  url?: string;
}

export type Strength = "clear" | "likely" | "depends";

export interface Right {
  title: string;
  plain: string;
  why: string;
  strength: Strength;
  citation: Citation;
}

export interface LeaseFlag {
  clause: string;
  quote: string;
  problem: string;
  citation?: Citation;
}

export interface BuildingSignal {
  label: string;
  detail: string;
  url?: string;
  kind: "record" | "review" | "news";
}

export interface Option {
  name: string;
  when: string;
  outcome: string;
  effort: string;
  url?: string;
}

export interface Step {
  title: string;
  detail: string;
  when?: string;
}

export interface Contact {
  name: string;
  helpsWith: string;
  phone?: string;
  url?: string;
}

export interface Answer {
  question: string;
  verdict: "yes" | "no" | "depends";
  answer: string;
  citation?: Citation;
}

export interface Brief {
  headline: string;
  summary: string;
  rights: Right[];
  leaseFlags: LeaseFlag[];
  building: { summary: string; signals: BuildingSignal[] };
  options: Option[];
  steps: Step[];
  contacts: Contact[];
  letter: string;
  /** Short description ready to paste into a 311 or agency complaint. */
  complaint: string;
  answers: Answer[];
  sources: { title: string; url: string }[];
}

export interface RecordsSummary {
  source: string;
  sourceUrl: string;
  found: boolean;
  total: number;
  open?: number;
  lines: string[];
  /** "list" records (like owner registration) show names instead of a count. */
  kind?: "count" | "list";
}

export interface Result {
  intake: Intake;
  place: Place;
  caseFile: CaseFile;
  records: RecordsSummary[];
  brief: Brief;
  checkedAt: string;
  sample?: boolean;
}

export type StepId = "lease" | "place" | "records" | "research" | "brief";

export type StreamEvent =
  | { type: "step"; id: StepId; state: "active" | "done" | "skipped"; note?: string }
  | { type: "search"; query: string }
  | { type: "result"; result: Result }
  | { type: "error"; message: string };
