"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useRouter } from "next/navigation";
import { DOCUMENTS, FIELDS, RETURNS } from "@/lib/mock/data";
import { THREADS } from "@/lib/mock/collab";
import { usePersona } from "@/lib/store";
import { cn } from "@/lib/utils";
import { FileText, Folder, MessageSquare, Search, Sigma } from "lucide-react";
import { Kbd } from "@/components/ui/primitives";

type Hit = { id: string; kind: "return" | "document" | "field" | "thread"; title: string; sub: string; href: string };

/** Challenge 09 — one search box that crosses object types, because "1099 Cascade" could be any of four things. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = React.useState("");
  const [sel, setSel] = React.useState(0);
  const router = useRouter();
  const persona = usePersona();
  const isClient = persona.role === "client";

  const hits: Hit[] = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const out: Hit[] = [];
    for (const r of RETURNS) {
      if (r.clientName.toLowerCase().includes(term))
        out.push({ id: r.id, kind: "return", title: r.clientName, sub: `${r.taxYear} · ${r.entity.toUpperCase()}`, href: `/returns/${r.id}` });
    }
    for (const d of DOCUMENTS) {
      if (d.title.toLowerCase().includes(term) || d.kind.toLowerCase().includes(term) || d.issuer.toLowerCase().includes(term))
        out.push({ id: d.id, kind: "document", title: d.title, sub: `${d.kind} · ${d.issuer}`, href: `/returns/${d.returnId}/review/${d.id}` });
      if (out.length > 60) break;
    }
    for (const f of FIELDS) {
      if (f.label.toLowerCase().includes(term) || f.line.toLowerCase().includes(term) || f.value.includes(term))
        out.push({ id: f.id, kind: "field", title: `${f.line} — ${f.label}`, sub: `${f.form} · ${f.value}`, href: `/returns/${f.returnId}/review/${f.docId}?field=${f.id}` });
    }
    for (const t of THREADS) {
      if (isClient && t.visibility === "internal") continue;
      if (t.subject.toLowerCase().includes(term))
        out.push({ id: t.id, kind: "thread", title: t.subject, sub: t.anchor.label, href: `/messages?thread=${t.id}` });
    }
    return out.slice(0, 12);
  }, [q, isClient]);

  React.useEffect(() => setSel(0), [q]);

  const go = (h: Hit) => { onOpenChange(false); setQ(""); router.push(h.href); };

  const icons = { return: Folder, document: FileText, field: Sigma, thread: MessageSquare };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-ink/25 backdrop-blur-[2px]" />
        <Dialog.Content
          className="fixed left-1/2 top-[14vh] z-[95] w-[min(620px,92vw)] -translate-x-1/2 overflow-hidden rounded-xl border border-rule bg-paper shadow-pop"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
            if (e.key === "Enter" && hits[sel]) { e.preventDefault(); go(hits[sel]); }
          }}
        >
          <Dialog.Title className="sr-only">Search</Dialog.Title>
          <div className="flex items-center gap-2.5 border-b border-rule px-4">
            <Search className="h-4 w-4 shrink-0 text-ink-4" />
            <input
              autoFocus value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search returns, documents, return lines, conversations…"
              className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-4"
            />
            <Kbd>esc</Kbd>
          </div>

          <div className="scrollbar-thin max-h-[52vh] overflow-y-auto p-1.5">
            {!q && (
              <p className="px-3 py-6 text-center text-xs text-ink-3">
                Try <span className="font-mono text-ink-2">Cascade</span>,{" "}
                <span className="font-mono text-ink-2">Line 19</span>, or{" "}
                <span className="font-mono text-ink-2">Halyard</span>.
              </p>
            )}
            {q && hits.length === 0 && (
              <p className="px-3 py-6 text-center text-xs text-ink-3">Nothing matches “{q}”.</p>
            )}
            {hits.map((h, i) => {
              const I = icons[h.kind];
              return (
                <button
                  key={`${h.kind}-${h.id}`}
                  onMouseEnter={() => setSel(i)}
                  onClick={() => go(h)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left",
                    i === sel ? "bg-board" : "hover:bg-board/60",
                  )}
                >
                  <I className="h-3.5 w-3.5 shrink-0 text-ink-4" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-ink">{h.title}</span>
                    <span className="block truncate text-2xs text-ink-3">{h.sub}</span>
                  </span>
                  <span className="eyebrow shrink-0 text-ink-4">{h.kind}</span>
                </button>
              );
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
