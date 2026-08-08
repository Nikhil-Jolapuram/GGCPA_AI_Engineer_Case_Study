import { DocStatus, ExtractedField, TaxDocument } from "@/lib/types";
import { DOCUMENTS, docsForReturn, fieldsForDoc } from "./data";

/**
 * Nothing here talks to a server. Every function below returns a Promise that
 * resolves on a timer, because the interesting frontend problems — skeletons,
 * optimistic updates, a document that is still being processed while you look
 * at it — only exist if latency exists. Swap these four functions for `fetch`
 * calls and the UI above them does not change.
 */

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export async function getDocuments(returnId: string): Promise<TaxDocument[]> {
  await wait(420);
  return docsForReturn(returnId);
}

export async function getFields(docId: string): Promise<ExtractedField[]> {
  await wait(260);
  return fieldsForDoc(docId);
}

export type PipelineStage = "queued" | "splitting" | "reading" | "extracting" | "matching" | "ready";

export const PIPELINE_COPY: Record<PipelineStage, string> = {
  queued: "Queued",
  splitting: "Separating pages",
  reading: "Reading the document",
  extracting: "Pulling out values",
  matching: "Matching to return lines",
  ready: "Ready to review",
};

/**
 * Simulates an event-driven ingest pipeline: the client gets progress events as
 * a worker moves the document along, not one long spinner.
 */
export function ingestDocument(
  name: string,
  onStage: (s: PipelineStage, pct: number) => void,
): { promise: Promise<{ id: string; confidence: number }>; cancel: () => void } {
  const steps: [PipelineStage, number, number][] = [
    ["queued", 6, 300],
    ["splitting", 22, 620],
    ["reading", 48, 900],
    ["extracting", 74, 780],
    ["matching", 92, 540],
    ["ready", 100, 260],
  ];
  let cancelled = false;
  const timers: ReturnType<typeof setTimeout>[] = [];

  const promise = new Promise<{ id: string; confidence: number }>((resolve, reject) => {
    let elapsed = 0;
    steps.forEach(([s, pct, ms]) => {
      elapsed += ms;
      timers.push(setTimeout(() => {
        if (cancelled) return;
        onStage(s, pct);
        if (s === "ready") {
          resolve({ id: `doc-new-${Date.now()}`, confidence: 84 + Math.floor(name.length % 12) });
        }
      }, elapsed));
    });
    timers.push(setTimeout(() => { if (cancelled) reject(new Error("cancelled")); }, elapsed + 50));
  });

  return { promise, cancel: () => { cancelled = true; timers.forEach(clearTimeout); } };
}

export async function decideOnField(fieldId: string, decision: "accept" | "reject"): Promise<{ ok: true }> {
  await wait(520);
  void fieldId; void decision;
  return { ok: true };
}

export async function setDocumentStatus(docId: string, status: DocStatus) {
  await wait(340);
  const d = DOCUMENTS.find((x) => x.id === docId);
  if (d) d.status = status;
  return d;
}
