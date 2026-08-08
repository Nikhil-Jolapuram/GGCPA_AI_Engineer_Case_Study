// ---------------------------------------------------------------------------
// Domain model. Everything below is fabricated, but the shapes are the ones a
// real backend would have to serve for this UI to work unchanged.
// ---------------------------------------------------------------------------

export type RoleId = "client" | "preparer" | "reviewer" | "admin" | "seasonal";

export interface Persona {
  id: string;
  name: string;
  initials: string;
  role: RoleId;
  title: string;
  org: string;
  /** Challenge 05: a firm employee who also has a personal return in the system. */
  personalReturnId?: string;
  scopeLabel: string;
}

/** The six stages every return moves through. Ordered. */
export type Stage =
  | "intake"
  | "documents"
  | "drafting"
  | "firm-review"
  | "client-approval"
  | "filed";

export type ActionOwner = "client" | "firm" | "irs";

/**
 * Challenge 06: one status object, two audiences. `label` is identical for
 * everyone. `clientLine` and `firmLine` differ only in specificity, never in
 * meaning. `internal` is firm-only and never renders for a client.
 */
export interface StageDescriptor {
  id: Stage;
  index: number;
  label: string;
  clientLine: string;
  firmLine: string;
  owner: ActionOwner;
  internal: string;
}

export type EntityType = "individual" | "s-corp" | "partnership" | "c-corp";

export interface TaxReturn {
  id: string;
  clientName: string;
  entity: EntityType;
  taxYear: number;
  stage: Stage;
  owner: ActionOwner;
  preparerId: string;
  reviewerId: string;
  dueDate: string; // ISO
  extended: boolean;
  /** Nothing can advance until these clear. Drives "Blocked" sort on the dashboard. */
  blockers: string[];
  openItems: number;
  aiFlags: number;
  docCount: number;
  docsPending: number;
  feeUsd: number;
  lastTouched: string; // ISO
  complexity: 1 | 2 | 3 | 4 | 5;
}

export type DocKind =
  | "W-2" | "1099-NEC" | "1099-INT" | "1099-DIV" | "1099-B" | "1099-R" | "1098"
  | "1098-T" | "K-1" | "Profit & Loss" | "Balance Sheet" | "Bank Statement"
  | "Receipt" | "Depreciation Schedule" | "Prior Year Return" | "Engagement Letter"
  | "Charitable Receipt" | "Mileage Log" | "Payroll Summary" | "Closing Disclosure";

export type DocStatus = "processing" | "needs-review" | "verified" | "rejected" | "requested";
export type DocSource = "client-upload" | "email-forward" | "payroll-connect" | "prior-year" | "firm-upload";

export interface TaxDocument {
  id: string;
  returnId: string;
  kind: DocKind;
  title: string;
  issuer: string;
  pages: number;
  status: DocStatus;
  source: DocSource;
  /** 0–100. `null` while processing. */
  confidence: number | null;
  flags: number;
  receivedAt: string;
  receivedBy: string;
  sizeKb: number;
  /** Which facsimile the mock viewer draws. */
  facsimile: "w2" | "1099nec" | "pl" | "generic";
  linkedFieldIds: string[];
}

/** Challenge 08: the six states of any value in the product. */
export type FieldState =
  | "ai-suggested"    // purple. AI wrote it, nobody has looked.
  | "needs-approval"  // amber. AI is unsure, or it contradicts something.
  | "verified"        // green. A human agreed.
  | "editable"        // neutral. Yours to type in.
  | "calculated"      // derived. Editable only at its inputs.
  | "locked";         // grey. Filed, or upstream of a signature.

export type ValueKind = "currency" | "ein" | "ssn" | "text" | "date" | "percent";

export interface BoundingBox {
  page: number;
  x: number; y: number; w: number; h: number; // percentages of page
}

/** Challenge 01: the transformation between source and return line. */
export interface Derivation {
  kind: "direct" | "sum" | "calculation" | "carryforward";
  formula: string;
  inputs: { label: string; value: number; docId?: string; fieldId?: string }[];
}

export interface AiNote {
  severity: "info" | "check" | "conflict";
  headline: string;
  reasoning: string;
  evidence: string[];
  uncertainty: string;
  suggestion: { accept: string; reject: string };
}

export interface ExtractedField {
  id: string;
  returnId: string;
  docId: string;
  form: string;      // "Form 1120-S"
  line: string;      // "Line 1a"
  label: string;     // "Gross receipts or sales"
  value: string;
  kind: ValueKind;
  state: FieldState;
  confidence: number | null;
  bbox: BoundingBox;
  derivation: Derivation;
  aiNote: AiNote | null;
  lockedReason?: string;
  threadId?: string;
  priorYear?: string;
}

export type Visibility = "internal" | "shared";
export type ThreadStatus = "open" | "waiting-client" | "waiting-firm" | "resolved";

export interface ThreadAnchor {
  kind: "document" | "field" | "return" | "task";
  id: string;
  label: string;
  href: string;
}

export interface ThreadedMessage {
  id: string;
  authorId: string;
  authorName: string;
  role: RoleId;
  body: string;
  sentAt: string;
  visibility: Visibility;
  attachments?: { name: string; kind: string }[];
}

export interface Thread {
  id: string;
  returnId: string;
  subject: string;
  anchor: ThreadAnchor;
  visibility: Visibility;
  status: ThreadStatus;
  owner: ActionOwner;
  unread: boolean;
  messages: ThreadedMessage[];
  updatedAt: string;
}

export type TaskKind = "upload" | "answer" | "review" | "approve" | "sign" | "fix";

export interface Task {
  id: string;
  returnId: string;
  title: string;
  detail: string;
  kind: TaskKind;
  owner: ActionOwner;
  dueDate: string;
  done: boolean;
  blocking: boolean;
  href: string;
  threadId?: string;
  docId?: string;
}

export interface Trailpoint { href: string; label: string; context: string; at: number }
