import {
  ActionOwner, DocKind, DocSource, DocStatus, EntityType, ExtractedField, Persona,
  Stage, StageDescriptor, Task, TaxDocument, TaxReturn, Thread,
} from "@/lib/types";
import { mulberry32, pick, NOW } from "@/lib/utils";
import { facBox } from "./facsimiles";

const iso = (dayOffset: number, hour = 10) =>
  new Date(NOW.getTime() + dayOffset * 86_400_000 + (hour - 14) * 3_600_000).toISOString();

// ── Stages ────────────────────────────────────────────────────────────────────
// Challenge 06. One vocabulary. The label never changes by audience; only the
// amount of detail underneath it does.
export const STAGES: StageDescriptor[] = [
  { id: "intake", index: 0, label: "Getting started", owner: "client",
    clientLine: "Sign your engagement letter so we can begin.",
    firmLine: "Engagement letter out for signature.",
    internal: "ENG-LTR sent via e-sign · no countersignature on file" },
  { id: "documents", index: 1, label: "Collecting documents", owner: "client",
    clientLine: "We're waiting on a few documents from you.",
    firmLine: "Open document requests outstanding with the client.",
    internal: "Request list generated from prior-year comparison · auto-nudge every 4 days" },
  { id: "drafting", index: 2, label: "We're preparing your return", owner: "firm",
    clientLine: "Nothing needed from you right now.",
    firmLine: "Preparer has the return. Extraction complete.",
    internal: "Assigned to preparer queue · AI extraction pass 2 of 2 complete" },
  { id: "firm-review", index: 3, label: "In review", owner: "firm",
    clientLine: "A second accountant is checking the work.",
    firmLine: "With reviewer. Preparer sign-off recorded.",
    internal: "Reviewer checklist 0/14 · diagnostics: 3 informational, 1 blocking" },
  { id: "client-approval", index: 4, label: "Ready for your approval",
    owner: "client",
    clientLine: "Review the summary and approve to file.",
    firmLine: "Waiting on client approval and e-signature.",
    internal: "8879 delivered · KBA not yet passed" },
  { id: "filed", index: 5, label: "Filed", owner: "irs",
    clientLine: "Filed and accepted. Nothing left to do.",
    firmLine: "Accepted by the IRS. Acknowledgement stored.",
    internal: "ACK received · DCN 60123720260311 · state ACK pending" },
];

export const stage = (id: Stage) => STAGES.find((s) => s.id === id)!;

// ── People ────────────────────────────────────────────────────────────────────
export const PERSONAS: Persona[] = [
  { id: "u-client", name: "Maya Okonjo", initials: "MO", role: "client",
    title: "Owner", org: "Halyard Robotics, Inc.", scopeLabel: "Your returns" },
  { id: "u-prep", name: "Ray Delgado", initials: "RD", role: "preparer",
    title: "Tax Preparer", org: "Kestrel & Voss CPAs", scopeLabel: "My 34 assigned returns" },
  { id: "u-rev", name: "Dana Whitfield", initials: "DW", role: "reviewer",
    title: "Senior Reviewer", org: "Kestrel & Voss CPAs",
    personalReturnId: "ret-whitfield", scopeLabel: "Review queue · firm-wide" },
  { id: "u-admin", name: "Priya Raman", initials: "PR", role: "admin",
    title: "Firm Administrator", org: "Kestrel & Voss CPAs", scopeLabel: "All 412 returns" },
  { id: "u-seasonal", name: "Tom Beck", initials: "TB", role: "seasonal",
    title: "Seasonal Staff", org: "Kestrel & Voss CPAs", scopeLabel: "Data entry queue" },
];

export const personaById = (id: string) => PERSONAS.find((p) => p.id === id);

// ── Returns ───────────────────────────────────────────────────────────────────
const CLIENTS: [string, EntityType, number][] = [
  ["Halyard Robotics, Inc.", "s-corp", 5],
  ["Okonjo, Maya & David", "individual", 3],
  ["Brightwater Dental PC", "c-corp", 4],
  ["Sable Creek Partners LP", "partnership", 5],
  ["Nomad Coffee Roasters LLC", "s-corp", 3],
  ["Vance, Eleanor", "individual", 2],
  ["Pinnacle Physio Group", "partnership", 4],
  ["Ironwood Construction Co.", "c-corp", 5],
  ["Lark & Fable Books LLC", "s-corp", 2],
  ["Adeyemi, Tunde", "individual", 1],
  ["Cobalt Analytics Inc.", "c-corp", 4],
  ["Marchetti Family Trust", "individual", 3],
  ["Redfern Logistics LLC", "s-corp", 4],
  ["Sundial Wellness PLLC", "partnership", 3],
  ["Kwan, Priscilla", "individual", 2],
  ["Whitfield, Dana", "individual", 2],
];

// Volume, so the dashboard and search are tested against a real book of work
// rather than a demo row. 110 returns is what a mid-size firm's season looks like.
const SURNAMES = ["Alvarez","Byrne","Castellanos","Dubois","Ekstrom","Falkner","Gutierrez","Hollis","Iyer","Janssen","Kowalski","Lindqvist","Moreau","Nakamura","Oyelaran","Petrov","Quintero","Rasmussen","Sandoval","Thackeray","Ueda","Villanueva","Wexler","Yamamoto","Zielinski","Boone","Chowdhury","Delacroix","Espinoza","Ferraro"];
const FIRSTS = ["Adam","Bianca","Cesar","Delia","Emeka","Fiona","Gus","Hana","Ivo","Jules","Kira","Lonnie","Mira","Nils","Odessa","Pavel","Rosa","Sven","Tessa","Uma"];
const BIZ_A = ["Cedar","Halcyon","Bramble","Torrent","Meadowlark","Quill","Anvil","Saltbox","Juniper","Foxglove","Barrow","Tidewater","Kestrel","Marlowe","Pergola"];
const BIZ_B = ["Systems","Provisions","Studio","Holdings","Millworks","Diagnostics","Freight","Creative","Orchards","Fabrication","Advisors","Outfitters","Labs","Ventures","Bindery"];
const BIZ_SUFFIX: EntityType[] = ["s-corp", "partnership", "c-corp"];

(function padClients() {
  const rnd = mulberry32(4242);
  for (let i = 0; i < 96; i++) {
    if (rnd() > 0.42) {
      CLIENTS.push([`${pick(rnd, BIZ_A)} ${pick(rnd, BIZ_B)} ${pick(rnd, ["LLC", "Inc.", "Co.", "PC"])}`, pick(rnd, BIZ_SUFFIX), (1 + Math.floor(rnd() * 5)) as number]);
    } else {
      CLIENTS.push([`${pick(rnd, SURNAMES)}, ${pick(rnd, FIRSTS)}`, "individual", (1 + Math.floor(rnd() * 3)) as number]);
    }
  }
})();

const BLOCKER_POOL = [
  "Missing 2025 K-1 from Sable Creek",
  "Client has not signed Form 8879",
  "EIN conflict with prior-year return",
  "Bank statements for Q4 not received",
  "Depreciation schedule from prior preparer missing",
  "Awaiting client answer on home-office square footage",
  "State registration lapsed — cannot e-file IL",
];

function buildReturns(): TaxReturn[] {
  const rnd = mulberry32(20260312);
  const stages: Stage[] = ["intake", "documents", "drafting", "firm-review", "client-approval", "filed"];
  return CLIENTS.map((c, i) => {
    const [clientName, entity, complexity] = c;
    const st: Stage = i === 0 ? "firm-review" : i === 1 ? "documents" : pick(rnd, stages);
    const blockerCount = i === 0 ? 1 : Math.floor(rnd() * 2.6);
    const id = i === 0 ? "ret-halyard" : i === 1 ? "ret-okonjo" : i === 15 ? "ret-whitfield" : `ret-${i}`;
    return {
      id,
      clientName,
      entity,
      taxYear: 2025,
      stage: st,
      owner: stage(st).owner,
      preparerId: pick(rnd, ["u-prep", "u-seasonal", "u-prep"]),
      reviewerId: "u-rev",
      dueDate: iso(i === 0 ? 3 : Math.floor(rnd() * 60) - 6),
      extended: rnd() > 0.72,
      blockers:
        i === 0
          ? ["EIN on the 2025 W-2 conflicts with the 2024 return"]
          : Array.from({ length: blockerCount }, (_, b) => BLOCKER_POOL[(i * 3 + b) % BLOCKER_POOL.length]),
      openItems: i === 0 ? 6 : Math.floor(rnd() * 14),
      aiFlags: i === 0 ? 3 : Math.floor(rnd() * 7),
      docCount: 0,
      docsPending: 0,
      feeUsd: 900 + Math.floor(rnd() * 22) * 250,
      lastTouched: iso(-Math.floor(rnd() * 9), 9 + Math.floor(rnd() * 8)),
      complexity: complexity as TaxReturn["complexity"],
    };
  });
}

export const RETURNS: TaxReturn[] = buildReturns();
export const HERO_RETURN_ID = "ret-halyard";
export const returnById = (id: string) => RETURNS.find((r) => r.id === id);

// ── Documents (volume, so search and filtering have something to chew on) ─────
const DOC_KINDS: DocKind[] = [
  "W-2", "1099-NEC", "1099-INT", "1099-DIV", "1099-B", "1099-R", "1098", "1098-T",
  "K-1", "Profit & Loss", "Balance Sheet", "Bank Statement", "Receipt",
  "Depreciation Schedule", "Prior Year Return", "Engagement Letter",
  "Charitable Receipt", "Mileage Log", "Payroll Summary", "Closing Disclosure",
];
const ISSUERS = [
  "Cascade Systems LLC", "First Prairie Bank", "Fidelity Investments", "Gusto Payroll",
  "Halyard Robotics, Inc.", "Northshore Credit Union", "Vanguard", "Sable Creek Partners LP",
  "City of Chicago", "Blue Harbor Mortgage", "Stripe, Inc.", "Illinois Dept. of Revenue",
  "Meridian Title Co.", "Wren & Oak Supply", "DePaul University", "Charity: Water",
];
const SOURCES: DocSource[] = ["client-upload", "email-forward", "payroll-connect", "prior-year", "firm-upload"];
const STATUSES: DocStatus[] = ["needs-review", "verified", "verified", "processing", "requested", "rejected"];

function buildDocuments(): TaxDocument[] {
  const rnd = mulberry32(773311);
  const docs: TaxDocument[] = [];

  // Three hand-authored documents drive the review screen end to end.
  docs.push(
    { id: "doc-pl", returnId: HERO_RETURN_ID, kind: "Profit & Loss",
      title: "2025 Statement of Operations", issuer: "Halyard Robotics, Inc.", pages: 3,
      status: "needs-review", source: "client-upload", confidence: 96, flags: 1,
      receivedAt: iso(-6, 16), receivedBy: "u-client", sizeKb: 214, facsimile: "pl",
      linkedFieldIds: ["f-1a", "f-2", "f-5", "f-8", "f-11", "f-12", "f-14", "f-19"] },
    { id: "doc-w2", returnId: HERO_RETURN_ID, kind: "W-2",
      title: "W-2 — Dana R. Okonjo (officer)", issuer: "Halyard Robotics, Inc.", pages: 1,
      status: "needs-review", source: "payroll-connect", confidence: 88, flags: 1,
      receivedAt: iso(-9, 8), receivedBy: "u-prep", sizeKb: 96, facsimile: "w2",
      linkedFieldIds: ["f-7", "f-ein", "f-ssw", "f-fedwh"] },
    { id: "doc-nec", returnId: HERO_RETURN_ID, kind: "1099-NEC",
      title: "1099-NEC from Cascade Systems", issuer: "Cascade Systems LLC", pages: 1,
      status: "needs-review", source: "email-forward", confidence: 74, flags: 1,
      receivedAt: iso(-4, 11), receivedBy: "u-client", sizeKb: 61, facsimile: "1099nec",
      linkedFieldIds: ["f-nec1"] },
  );

  RETURNS.forEach((r, ri) => {
    // Only the first 18 returns get real document objects. The long tail exists
    // to give the dashboard and search real volume; nobody opens those.
    if (ri > 17) return;
    const n = r.id === HERO_RETURN_ID ? 34 : 12 + Math.floor(rnd() * 16);
    for (let i = 0; i < n; i++) {
      const kind = pick(rnd, DOC_KINDS);
      const status = pick(rnd, STATUSES);
      const conf = status === "processing" || status === "requested" ? null : 40 + Math.floor(rnd() * 60);
      docs.push({
        id: `doc-${ri}-${i}`,
        returnId: r.id,
        kind,
        title: `${kind} — ${pick(rnd, ISSUERS)}`,
        issuer: pick(rnd, ISSUERS),
        pages: 1 + Math.floor(rnd() * 9),
        status,
        source: pick(rnd, SOURCES),
        confidence: conf,
        flags: conf !== null && conf < 70 ? 1 + Math.floor(rnd() * 2) : 0,
        receivedAt: iso(-Math.floor(rnd() * 70), 8 + Math.floor(rnd() * 10)),
        receivedBy: pick(rnd, ["u-client", "u-prep", "u-seasonal"]),
        sizeKb: 40 + Math.floor(rnd() * 3200),
        facsimile: "generic",
        linkedFieldIds: [],
      });
    }
  });

  return docs;
}

export const DOCUMENTS: TaxDocument[] = buildDocuments();

(function attachDocCounts() {
  const rnd = mulberry32(99127);
  RETURNS.forEach((r) => {
    const mine = DOCUMENTS.filter((d) => d.returnId === r.id);
    r.docCount = mine.length || 6 + Math.floor(rnd() * 24);
    r.docsPending = mine.length
      ? mine.filter((d) => d.status === "requested" || d.status === "processing").length
      : Math.floor(rnd() * 5);
  });
})();

export const docById = (id: string) => DOCUMENTS.find((d) => d.id === id);
export const docsForReturn = (id: string) => DOCUMENTS.filter((d) => d.returnId === id);

// ── Extracted fields ──────────────────────────────────────────────────────────
const bb = (fac: string, key: string, page = 1) => {
  const b = facBox(fac, key);
  return b ? { page, x: b.x, y: b.y, w: b.w, h: b.h } : { page, x: 4, y: 10, w: 40, h: 6 };
};

export const FIELDS: ExtractedField[] = [
  {
    id: "f-1a", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 1a", label: "Gross receipts or sales",
    value: "867,950", kind: "currency", state: "calculated", confidence: 96,
    bbox: bb("pl", "row-4"), priorYear: "742,310",
    derivation: {
      kind: "sum",
      formula: "Consulting + Product + Support contracts",
      inputs: [
        { label: "Consulting revenue", value: 428900, docId: "doc-pl" },
        { label: "Product revenue", value: 316400, docId: "doc-pl" },
        { label: "Support contracts", value: 122650, docId: "doc-pl" },
      ],
    },
    aiNote: {
      severity: "check",
      headline: "Three revenue rows were combined. One was left out on purpose.",
      reasoning:
        "The statement of operations lists four revenue rows. Three of them are sales of goods and services, so they belong on Line 1a. The fourth, 'Other income' of $8,120, is not sales revenue and was routed to Line 5 instead.",
      evidence: [
        "Statement of Operations, page 1, revenue section",
        "Total revenue on the statement is $876,070 — $8,120 more than Line 1a, which reconciles to Line 5",
        "The same split was used on the 2024 return",
      ],
      uncertainty: "If 'Other income' is actually a customer rebate, it should reduce Line 1a rather than sit on Line 5.",
      suggestion: { accept: "Keep the split", reject: "Put all four rows on Line 1a" },
    },
  },
  {
    id: "f-nec1", returnId: HERO_RETURN_ID, docId: "doc-nec",
    form: "Form 1120-S", line: "Line 1a", label: "1099-NEC nonemployee compensation",
    value: "122,650", kind: "currency", state: "needs-approval", confidence: 74,
    bbox: bb("1099nec", "1"),
    derivation: { kind: "direct", formula: "Box 1, as reported", inputs: [{ label: "1099-NEC Box 1", value: 122650, docId: "doc-nec" }] },
    aiNote: {
      severity: "conflict",
      headline: "This money looks like it is already counted.",
      reasoning:
        "Cascade Systems reported $122,650 in nonemployee compensation. The same amount appears as 'Support contracts' on the client's own statement of operations. Adding the 1099 on top of the books would overstate gross receipts by exactly $122,650.",
      evidence: [
        "1099-NEC Box 1: $122,650 from Cascade Systems LLC",
        "Statement of Operations, 'Support contracts': $122,650",
        "Cascade Systems is the only support-contract customer listed in the 2025 revenue detail",
      ],
      uncertainty: "The amounts match to the dollar, which is strong but not proof. A second support customer paying the identical amount would look the same.",
      suggestion: { accept: "Match to the books, don't add", reject: "Add as separate income" },
    },
  },
  {
    id: "f-ein", returnId: HERO_RETURN_ID, docId: "doc-w2",
    form: "Form 1120-S", line: "Header", label: "Employer identification number",
    value: "87-2149906", kind: "ein", state: "needs-approval", confidence: 62,
    bbox: bb("w2", "b"), priorYear: "87-2149960",
    derivation: { kind: "direct", formula: "Box b, as printed", inputs: [{ label: "W-2 Box b", value: 0, docId: "doc-w2" }] },
    aiNote: {
      severity: "conflict",
      headline: "The EIN on this W-2 doesn't match last year's return.",
      reasoning:
        "The 2024 return filed for this client used EIN 87-2149960. The W-2 delivered by payroll shows 87-2149906. The last two digits are transposed, which is the most common way an EIN gets keyed wrong.",
      evidence: [
        "2024 Form 1120-S, page 1: 87-2149960",
        "2025 W-2 Box b (payroll connection): 87-2149906",
        "IRS records were not checked — we don't have that connection",
      ],
      uncertainty: "We can't tell which one is right. One of the two filings has a typo, and it may be last year's.",
      suggestion: { accept: "Use the prior-year EIN", reject: "Keep the W-2 EIN" },
    },
  },
  {
    id: "f-7", returnId: HERO_RETURN_ID, docId: "doc-w2",
    form: "Form 1120-S", line: "Line 7", label: "Compensation of officers",
    value: "180,000", kind: "currency", state: "verified", confidence: 99,
    bbox: bb("w2", "1"), priorYear: "165,000",
    derivation: { kind: "direct", formula: "W-2 Box 1 for the sole officer", inputs: [{ label: "W-2 Box 1 — D. Okonjo", value: 180000, docId: "doc-w2" }] },
    aiNote: null,
  },
  {
    id: "f-ssw", returnId: HERO_RETURN_ID, docId: "doc-w2",
    form: "Form 1120-S", line: "Sched. B", label: "Social security wages",
    value: "176,100", kind: "currency", state: "locked", confidence: 99,
    bbox: bb("w2", "3"), lockedReason: "Capped at the 2025 social security wage base. Change the wage base, not this field.",
    derivation: { kind: "calculation", formula: "min(Box 1, 2025 wage base)", inputs: [{ label: "W-2 Box 1", value: 180000 }, { label: "2025 wage base", value: 176100 }] },
    aiNote: null,
  },
  {
    id: "f-fedwh", returnId: HERO_RETURN_ID, docId: "doc-w2",
    form: "Form 1120-S", line: "Sched. B", label: "Federal income tax withheld",
    value: "31,406", kind: "currency", state: "ai-suggested", confidence: 91,
    bbox: bb("w2", "2"),
    derivation: { kind: "direct", formula: "W-2 Box 2", inputs: [{ label: "W-2 Box 2", value: 31406, docId: "doc-w2" }] },
    aiNote: {
      severity: "info", headline: "Read straight off Box 2.",
      reasoning: "No transformation was applied. The printed value was carried across as-is.",
      evidence: ["W-2 Box 2 — Federal income tax withheld: $31,406.00"],
      uncertainty: "The scan was clean. Character confidence on the digits was above 99%.",
      suggestion: { accept: "Mark verified", reject: "Flag for re-scan" },
    },
  },
  {
    id: "f-2", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 2", label: "Cost of goods sold",
    value: "214,380", kind: "currency", state: "ai-suggested", confidence: 93,
    bbox: bb("pl", "row-5"), priorYear: "198,220",
    derivation: { kind: "direct", formula: "Statement of Operations, cost of goods sold", inputs: [{ label: "COGS", value: 214380, docId: "doc-pl" }] },
    aiNote: {
      severity: "info", headline: "Taken from the books without adjustment.",
      reasoning: "The statement of operations reports cost of goods sold on its own line, so no allocation was needed.",
      evidence: ["Statement of Operations, operating expense section: $214,380"],
      uncertainty: "Form 1125-A hasn't been reconciled yet. If inventory moved, this needs a second look.",
      suggestion: { accept: "Mark verified", reject: "Send back for 1125-A detail" },
    },
  },
  {
    id: "f-5", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 5", label: "Other income (loss)",
    value: "8,120", kind: "currency", state: "needs-approval", confidence: 58,
    bbox: bb("pl", "row-3"),
    derivation: { kind: "direct", formula: "Statement of Operations, 'Other income'", inputs: [{ label: "Other income", value: 8120, docId: "doc-pl" }] },
    aiNote: {
      severity: "check",
      headline: "We don't know what this $8,120 actually is.",
      reasoning:
        "The row is labelled only 'Other income'. Depending on what it represents it belongs on Line 5, or it should reduce an expense line, or it may not be taxable income at all.",
      evidence: ["Statement of Operations, revenue section, row 4", "No supporting detail was uploaded for this row", "The 2024 return had no Line 5 amount"],
      uncertainty: "This is a guess based on the label alone. Confidence is deliberately low.",
      suggestion: { accept: "Leave on Line 5", reject: "Ask the client what it is" },
    },
  },
  {
    id: "f-8", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 8", label: "Salaries and wages",
    value: "232,300", kind: "currency", state: "ai-suggested", confidence: 94,
    bbox: bb("pl", "row-7"), priorYear: "211,480",
    derivation: { kind: "direct", formula: "Salaries and wages, excluding officer compensation", inputs: [{ label: "Salaries and wages", value: 232300, docId: "doc-pl" }] },
    aiNote: {
      severity: "info", headline: "Officer pay was kept out of this line.",
      reasoning: "Officer compensation is reported separately on Line 7, so the $180,000 officer row was excluded here to avoid double-counting.",
      evidence: ["Statement of Operations lists officer compensation as its own row", "Line 7 already carries $180,000"],
      uncertainty: "Assumes only one officer. If a second officer is paid through the salaries row, Line 7 is understated.",
      suggestion: { accept: "Mark verified", reject: "Reallocate officer pay" },
    },
  },
  {
    id: "f-11", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 11", label: "Rents",
    value: "96,000", kind: "currency", state: "verified", confidence: 97,
    bbox: bb("pl", "row-8"), priorYear: "96,000",
    derivation: { kind: "direct", formula: "Rent — 1140 Ravenswood", inputs: [{ label: "Rent", value: 96000, docId: "doc-pl" }] },
    aiNote: null,
  },
  {
    id: "f-12", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 12", label: "Taxes and licenses",
    value: "33,410", kind: "currency", state: "editable", confidence: null,
    bbox: bb("pl", "row-9"), priorYear: "30,905",
    derivation: { kind: "direct", formula: "Taxes and licenses", inputs: [{ label: "Taxes and licenses", value: 33410, docId: "doc-pl" }] },
    aiNote: null,
  },
  {
    id: "f-14", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 14", label: "Depreciation",
    value: "27,240", kind: "currency", state: "calculated", confidence: 90,
    bbox: bb("pl", "row-10"), priorYear: "24,900",
    derivation: {
      kind: "calculation",
      formula: "Prior-year carryforward + current-year additions − disposals",
      inputs: [
        { label: "Carryforward from 2024 schedule", value: 24900 },
        { label: "2025 additions (MACRS 5-yr)", value: 4740 },
        { label: "Disposals", value: -2400 },
      ],
    },
    aiNote: {
      severity: "check",
      headline: "Built from the depreciation schedule, not the books.",
      reasoning:
        "The books show $27,240 of depreciation and amortization combined. The figure here was rebuilt from the asset schedule so amortization could be separated out.",
      evidence: ["2024 depreciation schedule, ending basis", "Two assets placed in service in Q2 2025", "One disposal recorded in November"],
      uncertainty: "The prior preparer's schedule is a scanned PDF. Basis figures were read by OCR and haven't been re-keyed.",
      suggestion: { accept: "Use the rebuilt figure", reject: "Use the book number" },
    },
  },
  {
    id: "f-19", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 19", label: "Other deductions",
    value: "38,930", kind: "currency", state: "needs-approval", confidence: 69,
    bbox: bb("pl", "row-11"), priorYear: "51,220",
    derivation: { kind: "direct", formula: "Other operating expense", inputs: [{ label: "Other operating expense", value: 38930, docId: "doc-pl" }] },
    aiNote: {
      severity: "check",
      headline: "Down 24% from last year with no detail attached.",
      reasoning:
        "Other deductions dropped from $51,220 to $38,930. A swing this size on a catch-all line usually means expenses were reclassified somewhere else, or a category stopped being recorded.",
      evidence: ["2024 Line 19: $51,220", "2025 Line 19: $38,930", "No expense detail schedule was uploaded for 2025"],
      uncertainty: "A drop is not an error. Without the detail we can't tell whether anything moved.",
      suggestion: { accept: "Accept as filed", reject: "Request the expense detail" },
    },
  },
  {
    id: "f-21", returnId: HERO_RETURN_ID, docId: "doc-pl",
    form: "Form 1120-S", line: "Line 21", label: "Ordinary business income",
    value: "53,810", kind: "currency", state: "locked", confidence: null,
    bbox: bb("pl", "row-13"),
    lockedReason: "Calculated from Lines 1a through 20. Edit an input line and this updates.",
    derivation: {
      kind: "calculation",
      formula: "Total income − total deductions",
      inputs: [
        { label: "Total income (1a + 5)", value: 876070 },
        { label: "Total deductions (2, 7, 8, 11, 12, 14, 19)", value: -822260 },
      ],
    },
    aiNote: null,
  },
];

export const fieldById = (id: string) => FIELDS.find((f) => f.id === id);
export const fieldsForDoc = (docId: string) => FIELDS.filter((f) => f.docId === docId);
export const fieldsForReturn = (rid: string) => FIELDS.filter((f) => f.returnId === rid);
