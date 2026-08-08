"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { THREADS } from "@/lib/mock/collab";
import { returnById } from "@/lib/mock/data";
import { useApp, usePersona } from "@/lib/store";
import { Card, EmptyState } from "@/components/ui/primitives";
import { OwnerPill } from "@/components/ui/status";
import { VisibilityTag } from "./CollabDrawer";
import { cn, relTime } from "@/lib/utils";
import { Inbox } from "lucide-react";

const FILTERS = [
  ["all", "Everything"],
  ["mine", "Needs my reply"],
  ["internal", "Internal notes"],
  ["shared", "Client-visible"],
  ["resolved", "Resolved"],
] as const;

export function MessageCenter() {
  const persona = usePersona();
  const isClient = persona.role === "client";
  const openThread = useApp((s) => s.openThread);
  const sp = useSearchParams();
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number][0]>("all");

  // Deep link from a notification or a task lands straight in the thread.
  React.useEffect(() => {
    const t = sp.get("thread");
    if (t) openThread(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp.get("thread")]);

  const visible = THREADS.filter((t) => !(isClient && t.visibility === "internal"));
  const rows = visible.filter((t) => {
    if (filter === "mine") return t.owner === (isClient ? "client" : "firm") && t.status !== "resolved";
    if (filter === "internal") return t.visibility === "internal";
    if (filter === "shared") return t.visibility === "shared";
    if (filter === "resolved") return t.status === "resolved";
    return true;
  });

  return (
    <div className="mx-auto max-w-[900px] px-5 py-5">
      <div className="eyebrow text-ink-4">Every conversation is attached to something</div>
      <h1 className="mt-0.5 font-display text-xl font-bold tracking-tight text-ink">Messages</h1>
      <p className="mt-1 max-w-xl text-xs leading-5 text-ink-3">
        There is no way to start a message that isn&apos;t about a document, a return line, a task or a return. That&apos;s
        what keeps this from turning into an inbox.
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {FILTERS.filter(([k]) => !(isClient && k === "internal")).map(([k, label]) => (
          <button
            key={k} onClick={() => setFilter(k)}
            className={cn("rounded-full border px-2.5 py-1 text-2xs transition-colors",
              filter === k ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink-2 hover:bg-board")}
          >
            {label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="mt-4"><EmptyState icon={Inbox} title="Nothing in this view" body="No conversations match that filter right now." /></div>
      ) : (
        <Card className="mt-4 divide-y divide-rule overflow-hidden">
          {rows.map((t) => {
            const ret = returnById(t.returnId);
            const last = t.messages[t.messages.length - 1];
            return (
              <button
                key={t.id} onClick={() => openThread(t.id)}
                className={cn("flex w-full gap-3 px-4 py-3 text-left hover:bg-ai-soft/25", t.status === "resolved" && "opacity-60")}
              >
                <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", t.unread ? "bg-attn" : "bg-transparent")} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold text-ink">{t.subject}</span>
                    <span className="shrink-0 text-[10px] text-ink-4">{relTime(t.updatedAt)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-ink-3">
                    {ret?.clientName} · {t.anchor.label}
                  </span>
                  <span className="mt-1 block truncate text-[11px] text-ink-2">
                    {last.authorName.split(" ")[0]}: {last.body}
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <VisibilityTag v={t.visibility} />
                    {t.status !== "resolved" && <OwnerPill owner={t.owner} audience={isClient ? "client" : "firm"} />}
                    {t.status === "resolved" && <span className="eyebrow rounded bg-board px-1.5 py-0.5 text-ink-3">Resolved</span>}
                  </span>
                </span>
              </button>
            );
          })}
        </Card>
      )}
    </div>
  );
}
