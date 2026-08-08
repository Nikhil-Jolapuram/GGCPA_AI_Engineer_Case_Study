"use client";

import * as React from "react";
import Link from "next/link";
import { docsForReturn, returnById } from "@/lib/mock/data";
import { getDocuments } from "@/lib/mock/api";
import { DocKind, DocStatus, TaxDocument } from "@/lib/types";
import { usePersona } from "@/lib/store";
import { Btn, Card, EmptyState, Skeleton, Tooltip } from "@/components/ui/primitives";
import { Confidence } from "@/components/ui/status";
import { Tick } from "@/components/ui/affordance";
import { cn, relTime } from "@/lib/utils";
import { FileSearch, FileText, Search, X } from "lucide-react";

const STATUS_META: Record<DocStatus, { word: string; cls: string }> = {
  processing: { word: "Being read", cls: "bg-ai-soft text-ai-deep ring-ai-line" },
  "needs-review": { word: "Needs review", cls: "bg-attn-soft text-attn ring-attn-line" },
  verified: { word: "Verified", cls: "bg-ok-soft text-ok ring-ok-line" },
  rejected: { word: "Sent back", cls: "bg-stop-soft text-stop ring-stop-line" },
  requested: { word: "Requested", cls: "bg-lock-soft text-lock ring-lock-line" },
};

/**
 * Challenge 09. The hierarchy is: facets narrow, search finds, grouping orients.
 * All three run against the same list so the count in the footer is always the
 * truth about what you're looking at.
 */
export function DocumentLibrary({ returnId }: { returnId: string }) {
  const ret = returnById(returnId);
  const persona = usePersona();
  const audience = persona.role === "client" ? "client" : "firm";

  const [docs, setDocs] = React.useState<TaxDocument[] | null>(null);
  const [q, setQ] = React.useState("");
  const [kinds, setKinds] = React.useState<Set<DocKind>>(new Set());
  const [statuses, setStatuses] = React.useState<Set<DocStatus>>(new Set());
  const [group, setGroup] = React.useState(true);
  const [limit, setLimit] = React.useState(40);

  React.useEffect(() => {
    let live = true;
    setDocs(null);
    getDocuments(returnId).then((d) => { if (live) setDocs(d); });
    return () => { live = false; };
  }, [returnId]);

  const all = docs ?? [];
  const kindCounts = React.useMemo(() => {
    const m = new Map<DocKind, number>();
    all.forEach((d) => m.set(d.kind, (m.get(d.kind) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [all]);

  const filtered = all.filter((d) => {
    if (q && !(`${d.title} ${d.issuer} ${d.kind}`.toLowerCase().includes(q.toLowerCase()))) return false;
    if (kinds.size && !kinds.has(d.kind)) return false;
    if (statuses.size && !statuses.has(d.status)) return false;
    return true;
  });

  const grouped = React.useMemo(() => {
    if (!group) return [["All documents", filtered]] as [string, TaxDocument[]][];
    const m = new Map<string, TaxDocument[]>();
    filtered.forEach((d) => m.set(d.kind, [...(m.get(d.kind) ?? []), d]));
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [filtered, group]);

  const toggle = <T,>(set: Set<T>, v: T, apply: (s: Set<T>) => void) => {
    const n = new Set(set);
    if (n.has(v)) n.delete(v); else n.add(v);
    apply(n);
  };

  if (!ret) return <div className="p-8 text-sm text-ink-3">No such return.</div>;

  let printed = 0;

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow text-ink-4">{ret.clientName} · {ret.taxYear}</div>
          <h1 className="mt-0.5 font-display text-xl font-bold tracking-tight text-ink">Documents</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-4" />
            <input
              value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search titles, issuers, form types"
              className="h-8 w-[260px] rounded-md border border-rule bg-white pl-8 pr-7 text-xs outline-none placeholder:text-ink-4"
            />
            {q && (
              <button onClick={() => setQ("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-4 hover:text-ink" aria-label="Clear">
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <Btn size="md" variant={group ? "primary" : "default"} onClick={() => setGroup((g) => !g)}>
            {group ? "Grouped by type" : "Flat list"}
          </Btn>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {(Object.keys(STATUS_META) as DocStatus[]).map((s) => {
          const n = all.filter((d) => d.status === s).length;
          if (!n) return null;
          const on = statuses.has(s);
          return (
            <button
              key={s} onClick={() => toggle(statuses, s, setStatuses)}
              className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-2xs transition-colors",
                on ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink-2 hover:bg-board")}
            >
              {STATUS_META[s].word}
              <span className="num opacity-60">{n}</span>
            </button>
          );
        })}
        <span className="mx-1 h-4 w-px bg-rule" />
        {kindCounts.slice(0, 8).map(([k, n]) => {
          const on = kinds.has(k);
          return (
            <button
              key={k} onClick={() => toggle(kinds, k, setKinds)}
              className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-2xs transition-colors",
                on ? "border-ai bg-ai text-white" : "border-rule bg-white text-ink-2 hover:bg-board")}
            >
              {k}
              <span className="num opacity-60">{n}</span>
            </button>
          );
        })}
        {(kinds.size > 0 || statuses.size > 0) && (
          <button onClick={() => { setKinds(new Set()); setStatuses(new Set()); }} className="text-2xs text-ai-deep underline">
            Clear filters
          </button>
        )}
      </div>

      {docs === null ? (
        <Card className="mt-4 divide-y divide-rule">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="h-8 w-8 rounded" />
              <div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-1/3" /><Skeleton className="h-2.5 w-1/5" /></div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          ))}
        </Card>
      ) : filtered.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={FileSearch}
            title="No documents match"
            body="Nothing here fits that search and those filters together. Clearing the filters usually finds it."
            action={<Btn onClick={() => { setQ(""); setKinds(new Set()); setStatuses(new Set()); }}>Clear everything</Btn>}
          />
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {grouped.map(([label, list]) => {
            if (printed >= limit) return null;
            const slice = list.slice(0, Math.max(0, limit - printed));
            printed += slice.length;
            return (
              <Card key={label} className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-rule bg-board/50 px-4 py-1.5">
                  <span className="eyebrow text-ink-3">{label}</span>
                  <span className="num text-[10px] text-ink-4">{list.length}</span>
                </div>
                <div className="ledger-rows divide-y divide-rule">
                  {slice.map((d) => (
                    <Link
                      key={d.id} href={`/returns/${returnId}/review/${d.id}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-ai-soft/30"
                    >
                      <span className="flex h-8 w-7 shrink-0 items-center justify-center rounded-[3px] border border-rule bg-white">
                        <FileText className="h-3.5 w-3.5 text-ink-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-ink">{d.title}</span>
                        <span className="block truncate text-[10px] text-ink-4">
                          {d.issuer} · {d.pages} {d.pages === 1 ? "page" : "pages"} · {sourceWord(d.source)} · {relTime(d.receivedAt)}
                        </span>
                      </span>
                      {d.flags > 0 && (
                        <Tooltip label={`${d.flags} value${d.flags === 1 ? "" : "s"} the AI wasn't confident about`}>
                          <span className="num rounded bg-attn-soft px-1.5 py-0.5 text-[10px] font-semibold text-attn ring-1 ring-attn-line">
                            {d.flags}
                          </span>
                        </Tooltip>
                      )}
                      <span className="hidden w-16 justify-end sm:flex">
                        <Confidence value={d.confidence} audience={audience} showWord={false} />
                      </span>
                      <span className={cn("eyebrow shrink-0 rounded px-1.5 py-0.5 ring-1", STATUS_META[d.status].cls)}>
                        {STATUS_META[d.status].word}
                      </span>
                    </Link>
                  ))}
                </div>
              </Card>
            );
          })}

          <div className="flex items-center justify-between pb-6 text-2xs text-ink-3">
            <span>Showing {Math.min(limit, filtered.length)} of {filtered.length} matching · {all.length} total on this return</span>
            {filtered.length > limit && <Btn size="sm" onClick={() => setLimit((l) => l + 60)}>Show more</Btn>}
          </div>
        </div>
      )}
    </div>
  );
}

function sourceWord(s: string) {
  return { "client-upload": "uploaded by client", "email-forward": "forwarded by email", "payroll-connect": "from payroll connection", "prior-year": "carried from last year", "firm-upload": "added by the firm" }[s] ?? s;
}
