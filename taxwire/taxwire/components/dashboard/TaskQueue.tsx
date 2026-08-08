"use client";

import * as React from "react";
import Link from "next/link";
import { TASKS } from "@/lib/mock/collab";
import { returnById } from "@/lib/mock/data";
import { usePersona, useApp } from "@/lib/store";
import { Card, Btn } from "@/components/ui/primitives";
import { OwnerPill } from "@/components/ui/status";
import { cn, dueLabel } from "@/lib/utils";
import { Check } from "lucide-react";
import { Tick } from "@/components/ui/affordance";
import { Tooltip } from "@/components/ui/primitives";
import { AFFORDANCE } from "@/components/ui/affordance";

export function TaskQueue() {
  const persona = usePersona();
  const isClient = persona.role === "client";
  const toast = useApp((s) => s.toast);
  const [done, setDone] = React.useState<Record<string, boolean>>({});

  const mine = TASKS.filter((t) => t.owner === (isClient ? "client" : "firm"));
  const theirs = TASKS.filter((t) => t.owner !== (isClient ? "client" : "firm"));

  const Section = ({ title, list, sub }: { title: string; list: typeof TASKS; sub: string }) => (
    <div className="mb-5">
      <div className="flex items-baseline gap-2 pb-2">
        <h2 className="eyebrow text-ink-3">{title}</h2>
        <span className="text-[11px] text-ink-4">{sub}</span>
      </div>
      <Card className="divide-y divide-rule overflow-hidden">
        {list.map((t) => {
          const isDone = done[t.id] || t.done;
          const ret = returnById(t.returnId);
          const due = dueLabel(t.dueDate);
          return (
            <div key={t.id} className="flex items-center gap-3 px-4 py-2.5">
              <button
                onClick={() => { setDone((d) => ({ ...d, [t.id]: !d[t.id] })); if (!isDone) toast(`“${t.title}” marked done`, "ok"); }}
                className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isDone ? "border-ok bg-ok" : "border-rule-strong hover:border-ink")}
                aria-label={isDone ? "Mark not done" : "Mark done"}
              >
                {isDone && <Check className="h-2.5 w-2.5 text-white" />}
              </button>
              <Tooltip label={AFFORDANCE[taskState(t, isClient)].meaning}>
                <span className="flex h-4 w-4 shrink-0 cursor-help items-center justify-center">
                  <Tick state={taskState(t, isClient)} size={11} />
                </span>
              </Tooltip>
              <div className="min-w-0 flex-1">
                <Link href={t.href} className={cn("block truncate text-xs hover:text-ai-deep", isDone ? "text-ink-4 line-through" : "font-medium text-ink")}>
                  {t.title}
                </Link>
                <div className="truncate text-[10px] text-ink-4">{ret?.clientName} · {t.detail}</div>
              </div>
              {t.blocking && !isDone && (
                <span className="eyebrow shrink-0 rounded bg-stop-soft px-1.5 py-0.5 text-stop ring-1 ring-stop-line">Blocking</span>
              )}
              <OwnerPill owner={t.owner} audience={isClient ? "client" : "firm"} />
              <span className={cn("num w-20 shrink-0 text-right text-[11px]", due.tone === "stop" ? "text-stop" : due.tone === "attn" ? "text-attn" : "text-ink-4")}>
                {due.text}
              </span>
            </div>
          );
        })}
        {list.length === 0 && <p className="px-4 py-6 text-center text-xs text-ink-3">Nothing here.</p>}
      </Card>
    </div>
  );

  return (
    <div className="mx-auto max-w-[900px] px-5 py-5">
      <div className="eyebrow text-ink-4">{isClient ? "Your 2025 taxes" : "Kestrel & Voss CPAs"}</div>
      <h1 className="mt-0.5 font-display text-xl font-bold tracking-tight text-ink">
        {isClient ? "Things we need from you" : "Open items"}
      </h1>

      <div className="mt-5">
        <Section title={isClient ? "Waiting on you" : "Yours to do"} list={mine} sub="Nothing moves until these clear" />
        <Section title={isClient ? "Waiting on your accountant" : "Waiting on clients"} list={theirs} sub="Not your move — shown so you know where it sits" />
      </div>

      {!isClient && (
        <Btn variant="ghost" size="sm" onClick={() => toast("Reminder sent to 3 clients", "ok")}>
          Nudge everyone waiting
        </Btn>
      )}
    </div>
  );
}

/**
 * Challenge 8. A task is a thing you may or may not be able to act on, exactly
 * like a field is. It resolves to the same six states, so the glyph on a task
 * row means precisely what the glyph on a return line means.
 */
function taskState(t: (typeof TASKS)[number], isClient: boolean) {
  if (t.done) return "verified" as const;
  if (t.owner !== (isClient ? "client" : "firm")) return "locked" as const;
  if (t.kind === "review" || t.kind === "approve") return "needs-approval" as const;
  if (t.kind === "sign") return "locked" as const;
  return "editable" as const;
}
