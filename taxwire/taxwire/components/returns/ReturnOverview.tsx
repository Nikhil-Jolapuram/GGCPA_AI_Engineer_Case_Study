"use client";

import * as React from "react";
import Link from "next/link";
import { docsForReturn, returnById, stage as stageOf, STAGES } from "@/lib/mock/data";
import { tasksForReturn, threadsForReturn } from "@/lib/mock/collab";
import { useApp, usePersona } from "@/lib/store";
import { Btn, Card, Tooltip } from "@/components/ui/primitives";
import { OwnerPill, ProgressRail, StatusBadge } from "@/components/ui/status";
import { cn, dueLabel, fmtDate, money, relTime } from "@/lib/utils";
import { ArrowRight, FileText, Lock, MessageSquare, ShieldAlert } from "lucide-react";

export function ReturnOverview({ returnId }: { returnId: string }) {
  const ret = returnById(returnId);
  const persona = usePersona();
  const scope = useApp((s) => s.scope);
  const openThread = useApp((s) => s.openThread);

  // A reviewer looking at their own personal return is a client here. That is
  // the whole answer to "a firm employee who also has a return in the system".
  const audience: "client" | "firm" =
    persona.role === "client" || scope === "personal" || persona.personalReturnId === returnId ? "client" : "firm";

  if (!ret) return <div className="p-8 text-sm text-ink-3">No such return.</div>;

  const s = stageOf(ret.stage);
  const docs = docsForReturn(returnId);
  const tasks = tasksForReturn(returnId);
  const threads = threadsForReturn(returnId).filter((t) => (audience === "client" ? t.visibility === "shared" : true));
  const blocked = ret.blockers.length > 0;

  return (
    <div className="mx-auto max-w-[1060px] px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="eyebrow text-ink-4">
            {ret.taxYear} · {ret.entity === "individual" ? "Form 1040" : ret.entity === "s-corp" ? "Form 1120-S" : ret.entity === "partnership" ? "Form 1065" : "Form 1120"}
            {ret.extended && " · Extended"}
          </div>
          <h1 className="mt-0.5 font-display text-xl font-bold tracking-tight text-ink">{ret.clientName}</h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge stage={ret.stage} audience={audience} />
          {audience === "firm" && (
            <Link href={`/returns/${returnId}/review/doc-pl`}>
              <Btn size="md" variant="primary">Review the return <ArrowRight className="h-3.5 w-3.5" /></Btn>
            </Link>
          )}
        </div>
      </div>

      <div className="mt-4">
        <ProgressRail current={ret.stage} audience={audience} />
      </div>

      {/* The one card that answers all five of "where is it / what happened /
          what's next / who owns it / what's blocking it". */}
      <Card className={cn("mt-4 overflow-hidden", blocked && "border-stop-line")}>
        <div className="flex flex-wrap items-start gap-4 p-4">
          <div className="min-w-0 flex-1">
            <div className="eyebrow text-ink-4">What happens next</div>
            <p className="mt-1 text-sm font-medium leading-6 text-ink">
              {audience === "client" ? s.clientLine : s.firmLine}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-2xs text-ink-3">Owned by</span>
              <OwnerPill owner={ret.owner} audience={audience} />
              <span className="text-2xs text-ink-3">·</span>
              <span className={cn("num text-2xs", dueLabel(ret.dueDate).tone === "stop" ? "text-stop" : "text-ink-3")}>
                Filing deadline {fmtDate(ret.dueDate)}
              </span>
            </div>
          </div>
          {audience === "firm" && (
            <Tooltip label="Only firm staff see this line. It never renders for a client.">
              <div className="max-w-[280px] cursor-help rounded-md border border-dashed border-rule-strong bg-board/60 px-2.5 py-2">
                <div className="eyebrow text-ink-4">Internal detail</div>
                <p className="num mt-0.5 text-[10px] leading-4 text-ink-2">{s.internal}</p>
              </div>
            </Tooltip>
          )}
        </div>

        {blocked && (
          <div className="border-t border-stop-line bg-stop-soft/50 px-4 py-3">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-stop" />
              <span className="eyebrow text-stop">
                {audience === "client" ? "We're stuck on" : `Blocking (${ret.blockers.length})`}
              </span>
            </div>
            <ul className="mt-1.5 space-y-1">
              {ret.blockers.map((b) => (
                <li key={b} className="flex items-center gap-2 text-xs text-ink-2">
                  <span className="h-1 w-1 rounded-full bg-stop" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card className="p-4">
            <div className="eyebrow pb-2.5 text-ink-4">What&apos;s already happened</div>
            <ol className="relative space-y-3 pl-4">
              <span className="absolute left-[3px] top-1 h-[calc(100%-8px)] w-px bg-rule" />
              {STAGES.filter((x) => x.index <= s.index).reverse().map((x) => (
                <li key={x.id} className="relative">
                  <span className={cn("absolute -left-4 top-1 h-[7px] w-[7px] rounded-full", x.index === s.index ? "bg-ink" : "bg-ok")} />
                  <div className="text-xs font-medium text-ink">{x.label}</div>
                  <div className="text-[11px] text-ink-3">{audience === "client" ? x.clientLine : x.firmLine}</div>
                  {audience === "firm" && x.index === s.index && (
                    <div className="num mt-0.5 text-[10px] text-ink-4">{x.internal}</div>
                  )}
                </li>
              ))}
            </ol>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between pb-2.5">
              <span className="eyebrow text-ink-4">Open items</span>
              <span className="text-2xs text-ink-3">{tasks.filter((t) => !t.done).length} left</span>
            </div>
            {tasks.length === 0 && <p className="text-xs text-ink-3">Nothing outstanding on this return.</p>}
            {tasks.map((t) => (
              <Link key={t.id} href={t.href} className="mb-1.5 flex items-center gap-2.5 rounded-md border border-rule px-3 py-2 last:mb-0 hover:border-rule-strong">
                <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", t.done ? "bg-ok" : t.blocking ? "bg-stop" : "bg-attn")} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-xs", t.done ? "text-ink-4 line-through" : "font-medium text-ink")}>{t.title}</span>
                  <span className="block truncate text-[10px] text-ink-4">{t.detail}</span>
                </span>
                <OwnerPill owner={t.owner} audience={audience} />
              </Link>
            ))}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center justify-between pb-2">
              <span className="eyebrow text-ink-4">Documents</span>
              <Link href={`/returns/${returnId}/documents`} className="text-2xs text-ai-deep hover:underline">See all {ret.docCount}</Link>
            </div>
            <div className="space-y-1.5">
              {docs.slice(0, 4).map((d) => (
                <Link key={d.id} href={`/returns/${returnId}/review/${d.id}`} className="flex items-center gap-2 rounded-md px-1 py-1 hover:bg-board/60">
                  <FileText className="h-3.5 w-3.5 shrink-0 text-ink-4" />
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-2">{d.title}</span>
                  <span className="text-[10px] text-ink-4">{relTime(d.receivedAt)}</span>
                </Link>
              ))}
              {docs.length === 0 && <p className="text-xs text-ink-3">No documents uploaded yet.</p>}
            </div>
          </Card>

          <Card className="p-4">
            <div className="eyebrow pb-2 text-ink-4">Conversations</div>
            {threads.map((t) => (
              <button key={t.id} onClick={() => openThread(t.id)} className="mb-1.5 block w-full rounded-md border border-rule p-2 text-left last:mb-0 hover:border-rule-strong">
                <div className="flex items-center gap-1.5">
                  {t.visibility === "internal" && <Lock className="h-2.5 w-2.5 text-attn" />}
                  <span className="truncate text-xs font-medium text-ink">{t.subject}</span>
                </div>
                <span className="mt-0.5 block truncate text-[10px] text-ink-4">{t.anchor.label}</span>
              </button>
            ))}
            {threads.length === 0 && <p className="text-xs text-ink-3">Nothing here yet.</p>}
            <Btn size="sm" variant="ghost" className="mt-1 w-full" onClick={() => openThread(null, `${ret.clientName} — ${ret.taxYear} return`)}>
              <MessageSquare className="h-3 w-3" /> Start a conversation
            </Btn>
          </Card>

          {audience === "firm" && (
            <Card className="p-4">
              <div className="eyebrow pb-2 text-ink-4">Engagement</div>
              <Row k="Fee" v={money(ret.feeUsd)} />
              <Row k="Complexity" v={"●".repeat(ret.complexity) + "○".repeat(5 - ret.complexity)} />
              <Row k="Documents" v={`${ret.docCount} (${ret.docsPending} pending)`} />
              <Row k="AI flags" v={String(ret.aiFlags)} />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between border-b border-rule py-1.5 last:border-0">
      <span className="text-2xs text-ink-3">{k}</span>
      <span className="num text-2xs text-ink">{v}</span>
    </div>
  );
}
