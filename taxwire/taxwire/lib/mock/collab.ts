import { Task, Thread } from "@/lib/types";
import { HERO_RETURN_ID } from "./data";
import { NOW } from "@/lib/utils";

const iso = (d: number, h = 10) => new Date(NOW.getTime() + d * 86_400_000 + (h - 14) * 3_600_000).toISOString();

/**
 * Challenge 02. Every thread is anchored to an object. There is no "compose new
 * message" affordance anywhere in this product that doesn't start from a
 * document, a field, a task or a return — which is what stops it becoming an inbox.
 */
export const THREADS: Thread[] = [
  {
    id: "th-19", returnId: HERO_RETURN_ID,
    subject: "Other deductions dropped 24% — need the detail",
    anchor: { kind: "field", id: "f-19", label: "1120-S · Line 19 · Other deductions", href: `/returns/${HERO_RETURN_ID}/review/doc-pl?field=f-19` },
    visibility: "shared", status: "waiting-client", owner: "client", unread: true,
    updatedAt: iso(-1, 15),
    messages: [
      { id: "m1", authorId: "u-prep", authorName: "Ray Delgado", role: "preparer", visibility: "shared", sentAt: iso(-2, 11),
        body: "Hi Maya — your other operating expense is about $12,000 lower than 2024. Could you send the detail behind that line? A category breakdown from the accounting system is fine." },
      { id: "m2", authorId: "u-client", authorName: "Maya Okonjo", role: "client", visibility: "shared", sentAt: iso(-1, 15),
        body: "We moved software subscriptions into COGS this year. I'll pull the report tomorrow." },
      { id: "m3", authorId: "u-rev", authorName: "Dana Whitfield", role: "reviewer", visibility: "internal", sentAt: iso(-1, 16),
        body: "If software moved into COGS, check Line 2 as well — it's up $16K and we accepted it at 93%. Don't sign off until both tie." },
    ],
  },
  {
    id: "th-ein", returnId: HERO_RETURN_ID,
    subject: "EIN mismatch against the 2024 return",
    anchor: { kind: "field", id: "f-ein", label: "1120-S · Header · EIN", href: `/returns/${HERO_RETURN_ID}/review/doc-w2?field=f-ein` },
    visibility: "internal", status: "waiting-firm", owner: "firm", unread: true,
    updatedAt: iso(0, 9),
    messages: [
      { id: "m1", authorId: "u-rev", authorName: "Dana Whitfield", role: "reviewer", visibility: "internal", sentAt: iso(0, 9),
        body: "Digits are transposed. Before we ask the client anything, pull the 2024 acknowledgement — whichever EIN the IRS accepted is the right one. Do not e-file until this resolves." },
    ],
  },
  {
    id: "th-nec", returnId: HERO_RETURN_ID,
    subject: "Cascade 1099 vs. support contract revenue",
    anchor: { kind: "document", id: "doc-nec", label: "1099-NEC from Cascade Systems", href: `/returns/${HERO_RETURN_ID}/review/doc-nec` },
    visibility: "internal", status: "open", owner: "firm", unread: false,
    updatedAt: iso(-3, 14),
    messages: [
      { id: "m1", authorId: "u-prep", authorName: "Ray Delgado", role: "preparer", visibility: "internal", sentAt: iso(-3, 14),
        body: "Amounts tie to the dollar. Treating the 1099 as already-booked revenue. Noting it here so review doesn't re-open it." },
    ],
  },
  {
    id: "th-docs", returnId: HERO_RETURN_ID,
    subject: "Q4 bank statements",
    anchor: { kind: "task", id: "task-bank", label: "Upload October–December bank statements", href: "/tasks?task=task-bank" },
    visibility: "shared", status: "waiting-client", owner: "client", unread: false,
    updatedAt: iso(-5, 10),
    messages: [
      { id: "m1", authorId: "u-prep", authorName: "Ray Delgado", role: "preparer", visibility: "shared", sentAt: iso(-5, 10),
        body: "We have January through September. Three more months and the bank reconciliation is done." },
    ],
  },
  {
    id: "th-mileage", returnId: "ret-okonjo",
    subject: "Home office square footage",
    anchor: { kind: "return", id: "ret-okonjo", label: "Okonjo, Maya & David — 2025", href: "/returns/ret-okonjo" },
    visibility: "shared", status: "waiting-client", owner: "client", unread: true,
    updatedAt: iso(-1, 12),
    messages: [
      { id: "m1", authorId: "u-prep", authorName: "Ray Delgado", role: "preparer", visibility: "shared", sentAt: iso(-1, 12),
        body: "For the home office deduction I need the square footage of the room you work in, and the total square footage of the house." },
    ],
  },
  {
    id: "th-dep", returnId: HERO_RETURN_ID,
    subject: "Prior preparer's depreciation schedule is a scan",
    anchor: { kind: "field", id: "f-14", label: "1120-S · Line 14 · Depreciation", href: `/returns/${HERO_RETURN_ID}/review/doc-pl?field=f-14` },
    visibility: "internal", status: "open", owner: "firm", unread: false,
    updatedAt: iso(-8, 9),
    messages: [
      { id: "m1", authorId: "u-seasonal", authorName: "Tom Beck", role: "seasonal", visibility: "internal", sentAt: iso(-8, 9),
        body: "Re-keyed basis for the two 2025 additions. Did not touch the 2019–2023 assets — those are still whatever OCR read." },
      { id: "m2", authorId: "u-prep", authorName: "Ray Delgado", role: "preparer", visibility: "internal", sentAt: iso(-8, 13),
        body: "Good. Leave them. We're within materiality and the client is switching to our fixed-asset system next year." },
    ],
  },
  {
    id: "th-8879", returnId: "ret-3",
    subject: "8879 out for signature",
    anchor: { kind: "return", id: "ret-3", label: "Sable Creek Partners LP — 2025", href: "/returns/ret-3" },
    visibility: "shared", status: "waiting-client", owner: "client", unread: false,
    updatedAt: iso(-2, 16),
    messages: [
      { id: "m1", authorId: "u-prep", authorName: "Ray Delgado", role: "preparer", visibility: "shared", sentAt: iso(-2, 16),
        body: "Your return is ready. Approve the summary and sign Form 8879 and we'll transmit the same day." },
    ],
  },
  {
    id: "th-resolved", returnId: HERO_RETURN_ID,
    subject: "Officer comp confirmed against payroll",
    anchor: { kind: "field", id: "f-7", label: "1120-S · Line 7 · Compensation of officers", href: `/returns/${HERO_RETURN_ID}/review/doc-w2?field=f-7` },
    visibility: "internal", status: "resolved", owner: "firm", unread: false,
    updatedAt: iso(-10, 11),
    messages: [
      { id: "m1", authorId: "u-prep", authorName: "Ray Delgado", role: "preparer", visibility: "internal", sentAt: iso(-10, 11),
        body: "Gusto connection matches the W-2 exactly. Marked verified." },
    ],
  },
];

export const threadById = (id: string) => THREADS.find((t) => t.id === id);
export const threadsForAnchor = (kind: string, id: string) => THREADS.filter((t) => t.anchor.kind === kind && t.anchor.id === id);
export const threadsForReturn = (rid: string) => THREADS.filter((t) => t.returnId === rid);

// ── Tasks ─────────────────────────────────────────────────────────────────────
export const TASKS: Task[] = [
  { id: "task-eng", returnId: "ret-okonjo", title: "Sign your engagement letter", detail: "One signature. Takes about a minute.", kind: "sign", owner: "client", dueDate: iso(2), done: true, blocking: false, href: "/start" },
  { id: "task-1099", returnId: "ret-okonjo", title: "Upload your 1099-NEC", detail: "From any client who paid you $600 or more.", kind: "upload", owner: "client", dueDate: iso(4), done: false, blocking: true, href: "/start" },
  { id: "task-bank", returnId: HERO_RETURN_ID, title: "Upload October–December bank statements", detail: "PDF exports from First Prairie Bank are fine.", kind: "upload", owner: "client", dueDate: iso(1), done: false, blocking: true, href: `/returns/${HERO_RETURN_ID}/documents`, threadId: "th-docs" },
  { id: "task-office", returnId: "ret-okonjo", title: "Answer: home office square footage", detail: "Two numbers — the room, and the whole house.", kind: "answer", owner: "client", dueDate: iso(4), done: false, blocking: false, href: "/messages?thread=th-mileage", threadId: "th-mileage" },
  { id: "task-19", returnId: HERO_RETURN_ID, title: "Send the other-deductions detail", detail: "A category breakdown from your accounting system.", kind: "answer", owner: "client", dueDate: iso(2), done: false, blocking: false, href: "/messages?thread=th-19", threadId: "th-19" },
  { id: "task-rev-ein", returnId: HERO_RETURN_ID, title: "Resolve the EIN conflict", detail: "Pull the 2024 IRS acknowledgement before asking the client.", kind: "fix", owner: "firm", dueDate: iso(0), done: false, blocking: true, href: `/returns/${HERO_RETURN_ID}/review/doc-w2?field=f-ein`, threadId: "th-ein" },
  { id: "task-rev-flags", returnId: HERO_RETURN_ID, title: "Clear 3 AI flags on the 1120-S", detail: "Line 5, Line 19, and the Cascade 1099 overlap.", kind: "review", owner: "firm", dueDate: iso(1), done: false, blocking: true, href: `/returns/${HERO_RETURN_ID}/review/doc-pl` },
  { id: "task-approve", returnId: "ret-3", title: "Approve and sign Form 8879", detail: "Review the summary, then sign to authorise filing.", kind: "approve", owner: "client", dueDate: iso(3), done: false, blocking: true, href: "/returns/ret-3", threadId: "th-8879" },
];

export const tasksForReturn = (rid: string) => TASKS.filter((t) => t.returnId === rid);
export const taskById = (id: string) => TASKS.find((t) => t.id === id);
