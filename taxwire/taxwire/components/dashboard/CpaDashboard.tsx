"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { RETURNS } from "@/lib/mock/data";
import { TASKS, THREADS } from "@/lib/mock/collab";
import { rank } from "@/lib/priority";
import { useApp, usePersona, roleLabel } from "@/lib/store";
import { cn, daysFromNow, dueLabel, money, relTime } from "@/lib/utils";
import { Btn, Card, EmptyState, Tooltip } from "@/components/ui/primitives";
import { OwnerPill, StatusBadge } from "@/components/ui/status";
import { AlertTriangle, ArrowRight, CalendarClock, Inbox, Search, Sparkles, Users } from "lucide-react";

type Sort = "priority" | "due" | "name";

export function CpaDashboard() {
  const persona = usePersona();
  const sp = useSearchParams();
  const openThread = useApp((s) => s.openThread);
  const toast = useApp((s) => s.toast);

  const [q, setQ] = React.useState("");
  const [sort, setSort] = React.useState<Sort>("priority");
  const [scope, setScope] = React.useState<"mine" | "firm">(persona.role === "preparer" || persona.role === "seasonal" ? "mine" : "firm");
  const [filter, setFilter] = React.useState<string>(sp.get("filter") ?? "actionable");

  const mine = React.useMemo(
    () => RETURNS.filter((r) => (scope === "mine" ? r.preparerId === persona.id || persona.role === "reviewer" : true)),
    [scope, persona.id, persona.role],
  );

  const ranked = React.useMemo(() => rank(mine), [mine]);

  const counts = {
    blocked: ranked.filter((x) => x.ret.blockers.length && x.ret.owner === "firm").length,
    flags: ranked.reduce((n, x) => n + (x.ret.owner === "firm" ? x.ret.aiFlags : 0), 0),
    soon: ranked.filter((x) => daysFromNow(x.ret.dueDate) <= 7 && x.ret.stage !== "filed").length,
    waiting: ranked.filter((x) => x.ret.owner === "client").length,
  };

  const rows = ranked.filter((x) => {
    if (q && !x.ret.clientName.toLowerCase().includes(q.toLowerCase())) return false;
    if (filter === "blocked") return x.ret.blockers.length > 0 && x.ret.owner === "firm";
    if (filter === "flags") return x.ret.aiFlags > 0 && x.ret.owner === "firm";
    if (filter === "waiting") return x.ret.owner === "client";
    if (filter === "soon") return daysFromNow(x.ret.dueDate) <= 7 && x.ret.stage !== "filed";
    if (filter === "actionable") return x.ret.owner === "firm" && x.ret.stage !== "filed";
    return true;
  });

  const sorted = [...rows].sort((a, b) => {
    if (sort === "due") return new Date(a.ret.dueDate).getTime() - new Date(b.ret.dueDate).getTime();
    if (sort === "name") return a.ret.clientName.localeCompare(b.ret.clientName);
    return 0;
  });

  const unreadThreads = THREADS.filter((t) => t.unread);

  return (
    <div className="mx-auto max-w-[1240px] px-5 py-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow text-ink-4">Thursday, March 12 · 34 days to the deadline</div>
          <h1 className="mt-0.5 font-display text-xl font-bold tracking-tight text-ink">
            {persona.name.split(" ")[0]}, here&apos;s what&apos;s actually blocked.
          </h1>
        </div>
        {(persona.role === "reviewer" || persona.role === "admin") && (
          <div className="inline-flex rounded-md border border-rule bg-white p-0.5">
            {(["mine", "firm"] as const).map((s) => (
              <button
                key={s} onClick={() => setScope(s)}
                className={cn("rounded px-2.5 py-1 text-xs font-medium transition-colors",
                  scope === s ? "bg-ink text-white" : "text-ink-3 hover:text-ink")}
              >
                {s === "mine" ? "My queue" : "Whole firm"}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Four numbers, each of which is a filter. A number you can't act on doesn't belong here. */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat label="Blocked" value={counts.blocked} sub="Can't move until you act" icon={AlertTriangle} tone="stop" active={filter === "blocked"} onClick={() => setFilter("blocked")} />
        <Stat label="AI flags to clear" value={counts.flags} sub="Across your returns" icon={Sparkles} tone="ai" active={filter === "flags"} onClick={() => setFilter("flags")} />
        <Stat label="Filing within 7 days" value={counts.soon} sub="Extensions included" icon={CalendarClock} tone="attn" active={filter === "soon"} onClick={() => setFilter("soon")} />
        <Stat label="Waiting on clients" value={counts.waiting} sub="Not your move" icon={Users} tone="ink" active={filter === "waiting"} onClick={() => setFilter("waiting")} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-rule px-3 py-2">
            <span className="eyebrow text-ink-3">Work queue</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-ink-4" />
              <input
                value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter clients"
                className="h-7 w-[168px] rounded-md border border-rule bg-white pr-2 text-xs outline-none placeholder:text-ink-4"
                style={{ paddingLeft: 24 }}
              />
            </div>
            <button
              onClick={() => setFilter("all")}
              className={cn("rounded-full border px-2 py-0.5 text-2xs", filter === "all" ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink-2")}
            >
              Everything
            </button>
            <button
              onClick={() => setFilter("actionable")}
              className={cn("rounded-full border px-2 py-0.5 text-2xs", filter === "actionable" ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink-2")}
            >
              Mine to move
            </button>
            <div className="flex-1" />
            <label className="flex items-center gap-1.5 text-2xs text-ink-3">
              Sort
              <select
                value={sort} onChange={(e) => setSort(e.target.value as Sort)}
                className="h-7 rounded-md border border-rule bg-white px-1.5 text-xs text-ink outline-none"
              >
                <option value="priority">Urgency</option>
                <option value="due">Due date</option>
                <option value="name">Client name</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-[26px_minmax(0,1.5fr)_130px_minmax(0,1.3fr)_92px_86px] items-center gap-2 border-b border-rule bg-board/60 px-3 py-1.5">
            {["", "Client", "Status", "Next action", "Due", ""].map((h, i) => (
              <span key={i} className="eyebrow truncate text-ink-4">{h}</span>
            ))}
          </div>

          <div className="ledger-rows max-h-[560px] overflow-y-auto scrollbar-thin">
            {sorted.length === 0 && (
              <div className="p-6">
                <EmptyState icon={Inbox} title="Nothing here" body="No returns match this filter. Try 'Everything', or clear the client filter." />
              </div>
            )}
            {sorted.slice(0, 60).map((x, i) => {
              const blocked = x.ret.blockers.length > 0 && x.ret.owner === "firm";
              const due = dueLabel(x.ret.dueDate);
              return (
                <div
                  key={x.ret.id}
                  className={cn(
                    "grid grid-cols-[26px_minmax(0,1.5fr)_130px_minmax(0,1.3fr)_92px_86px] items-center gap-2 border-b border-rule px-3 py-2 last:border-0 hover:bg-ai-soft/30",
                    blocked && "border-l-2 border-l-stop",
                  )}
                >
                  <span className="num text-[10px] text-ink-4">{sort === "priority" ? i + 1 : ""}</span>

                  <div className="min-w-0">
                    <Link href={`/returns/${x.ret.id}`} className="block truncate text-xs font-medium text-ink hover:text-ai-deep">
                      {x.ret.clientName}
                    </Link>
                    <div className="flex items-center gap-1.5 text-[10px] text-ink-4">
                      <span className="uppercase">{x.ret.entity.replace("-", " ")}</span>
                      <span>·</span>
                      <span className="truncate">{relTime(x.ret.lastTouched)}</span>
                      {x.ret.extended && <span className="rounded bg-board px-1 text-ink-3">EXT</span>}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <StatusBadge stage={x.ret.stage} audience="firm" size="sm" showOwner={false} />
                    <div className="mt-1"><OwnerPill owner={x.ret.owner} audience="firm" /></div>
                  </div>

                  <div className="min-w-0">
                    <div className={cn("truncate text-xs", blocked ? "font-medium text-stop" : "text-ink-2")}>{x.nextAction}</div>
                    <Tooltip label={blocked ? x.ret.blockers.join(" · ") : x.reason}>
                      <div className="truncate text-[10px] text-ink-4">{x.reason}</div>
                    </Tooltip>
                  </div>

                  <div className={cn("num text-[11px]", due.tone === "stop" ? "font-semibold text-stop" : due.tone === "attn" ? "text-attn" : "text-ink-3")}>
                    {due.text}
                  </div>

                  <div className="flex justify-end">
                    {x.ret.owner === "client" ? (
                      <Btn size="sm" variant="ghost" onClick={() => toast(`Reminder sent to ${x.ret.clientName}`, "ok")}>Nudge</Btn>
                    ) : (
                      <Link href={x.actionHref}>
                        <Btn size="sm" variant={blocked ? "danger" : "default"}>
                          Open <ArrowRight className="h-3 w-3" />
                        </Btn>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-rule px-3 py-2 text-2xs text-ink-3">
            <span>Showing {Math.min(60, sorted.length)} of {ranked.length} returns</span>
            <span className="num">Fees in queue · {money(sorted.reduce((n, x) => n + x.ret.feeUsd, 0))}</span>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-3">
            <div className="eyebrow pb-2 text-ink-3">Waiting on a reply</div>
            {unreadThreads.slice(0, 4).map((t) => (
              <button
                key={t.id} onClick={() => openThread(t.id)}
                className="mb-1.5 block w-full rounded-md border border-rule bg-white p-2 text-left last:mb-0 hover:border-rule-strong"
              >
                <div className="truncate text-xs font-medium text-ink">{t.subject}</div>
                <div className="mt-0.5 truncate text-[10px] text-ink-4">{t.anchor.label}</div>
              </button>
            ))}
          </Card>

          <Card className="p-3">
            <div className="eyebrow pb-2 text-ink-3">Your open items</div>
            {TASKS.filter((t) => t.owner === "firm" && !t.done).map((t) => (
              <Link key={t.id} href={t.href} className="mb-1.5 block rounded-md border border-rule p-2 last:mb-0 hover:border-rule-strong">
                <div className="flex items-start gap-1.5">
                  {t.blocking && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-stop" />}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-ink">{t.title}</div>
                    <div className="truncate text-[10px] text-ink-4">{t.detail}</div>
                  </div>
                </div>
              </Link>
            ))}
          </Card>

          <Card className="border-ai-line bg-ai-soft/40 p-3">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-ai" />
              <span className="eyebrow text-ai-deep">What the AI did overnight</span>
            </div>
            <p className="mt-1.5 text-xs leading-5 text-ink-2">
              Read 41 new documents, matched 388 values to return lines, and stopped on{" "}
              <span className="font-semibold">{counts.flags}</span> it wasn&apos;t confident enough to fill in.
            </p>
            <p className="mt-1.5 text-[11px] leading-4 text-ink-3">
              It never marked anything verified on its own. Only a person can do that.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, icon: I, tone, active, onClick }: {
  label: string; value: number; sub: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "stop" | "ai" | "attn" | "ink"; active: boolean; onClick: () => void;
}) {
  const tones = {
    stop: "text-stop border-stop-line bg-stop-soft/50",
    ai: "text-ai-deep border-ai-line bg-ai-soft/50",
    attn: "text-attn border-attn-line bg-attn-soft/50",
    ink: "text-ink-2 border-rule bg-white",
  }[tone];
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-lg border px-3 py-2.5 text-left transition-all",
        tones, active ? "ring-2 ring-ink ring-offset-1" : "hover:brightness-[.98]",
      )}
    >
      <div className="flex items-center gap-1.5">
        <I className="h-3.5 w-3.5" />
        <span className="eyebrow">{label}</span>
      </div>
      <div className="num mt-1 text-2xl font-semibold leading-none tracking-tight text-ink">{value}</div>
      <div className="mt-1 text-[10px] text-ink-3">{sub}</div>
    </button>
  );
}
