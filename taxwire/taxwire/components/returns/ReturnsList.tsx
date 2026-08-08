"use client";

import * as React from "react";
import Link from "next/link";
import { RETURNS } from "@/lib/mock/data";
import { rank } from "@/lib/priority";
import { usePersona } from "@/lib/store";
import { Card } from "@/components/ui/primitives";
import { OwnerPill, StatusBadge } from "@/components/ui/status";
import { cn, dueLabel, relTime } from "@/lib/utils";
import { Search } from "lucide-react";

export function ReturnsList() {
  const persona = usePersona();
  const [q, setQ] = React.useState("");
  const ranked = React.useMemo(() => rank(RETURNS), []);
  const rows = ranked.filter((x) => x.ret.clientName.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow text-ink-4">{persona.org}</div>
          <h1 className="mt-0.5 font-display text-xl font-bold tracking-tight text-ink">All returns</h1>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-4" />
          <input
            value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${RETURNS.length} returns`}
            className="h-8 w-[260px] rounded-md border border-rule bg-white pl-8 pr-2 text-xs outline-none placeholder:text-ink-4"
          />
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="ledger-rows max-h-[calc(100vh-190px)] divide-y divide-rule overflow-y-auto scrollbar-thin">
          {rows.map((x) => {
            const due = dueLabel(x.ret.dueDate);
            return (
              <Link key={x.ret.id} href={`/returns/${x.ret.id}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-ai-soft/30">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium text-ink">{x.ret.clientName}</div>
                  <div className="truncate text-[10px] text-ink-4">
                    {x.ret.taxYear} · {x.ret.entity.replace("-", " ").toUpperCase()} · {x.ret.docCount} documents · {relTime(x.ret.lastTouched)}
                  </div>
                </div>
                <StatusBadge stage={x.ret.stage} audience="firm" size="sm" showOwner={false} />
                <OwnerPill owner={x.ret.owner} audience="firm" />
                <span className={cn("num w-24 text-right text-[11px]", due.tone === "stop" ? "font-semibold text-stop" : "text-ink-3")}>
                  {due.text}
                </span>
              </Link>
            );
          })}
        </div>
        <div className="border-t border-rule px-4 py-2 text-2xs text-ink-3">
          {rows.length} of {RETURNS.length} returns
        </div>
      </Card>
    </div>
  );
}
