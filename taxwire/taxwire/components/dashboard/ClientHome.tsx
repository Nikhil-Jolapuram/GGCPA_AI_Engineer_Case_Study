"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { TASKS, THREADS } from "@/lib/mock/collab";
import { returnById } from "@/lib/mock/data";
import { ingestDocument, PipelineStage, PIPELINE_COPY } from "@/lib/mock/api";
import { useApp } from "@/lib/store";
import { cn, dueLabel } from "@/lib/utils";
import { Btn, Card } from "@/components/ui/primitives";
import { ProgressRail, StatusBadge } from "@/components/ui/status";
import { Check, ChevronRight, FileUp, Lock, MessageSquare, Sparkles } from "lucide-react";

const RETURN_ID = "ret-okonjo";

/**
 * Challenge 03. A first-time client should be able to answer "what do I do now?"
 * without reading. So the screen has exactly one thing that looks pressable, the
 * rest of the product stays out of the way until the first task is done, and the
 * progress ring is the only ornament — it exists to say "this ends".
 */
export function ClientHome() {
  const complete = useApp((s) => s.completeOnboarding);
  const toast = useApp((s) => s.toast);
  const openThread = useApp((s) => s.openThread);
  const ret = returnById(RETURN_ID)!;

  const tasks = TASKS.filter((t) => t.returnId === RETURN_ID && t.owner === "client");
  const [localDone, setLocalDone] = React.useState<Record<string, boolean>>({ "task-eng": true });
  const [stage, setStage] = React.useState<PipelineStage | null>(null);
  const [pct, setPct] = React.useState(0);

  const finished = tasks.filter((t) => localDone[t.id] || t.done).length;
  const total = tasks.length;
  const primary = tasks.find((t) => !localDone[t.id] && !t.done);

  const upload = () => {
    if (!primary) return;
    setPct(0);
    const { promise } = ingestDocument("1099-NEC.pdf", (s, p) => { setStage(s); setPct(p); });
    promise.then(() => {
      setTimeout(() => {
        setStage(null);
        setLocalDone((d) => ({ ...d, [primary.id]: true }));
        toast("1099-NEC read and matched to your return", "ok");
        if (finished + 1 >= total) complete();
      }, 500);
    });
  };

  const allDone = !primary;

  return (
    <div className="mx-auto max-w-[820px] px-5 py-8">
      <AnimatePresence mode="wait">
        {!allDone ? (
          <motion.div key="onboarding" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <div className="flex items-start gap-5">
              <ProgressRing done={finished} total={total} />
              <div className="min-w-0 pt-1">
                <div className="eyebrow text-ink-4">Your 2025 taxes · Kestrel &amp; Voss CPAs</div>
                <h1 className="mt-1 font-display text-2xl font-bold leading-tight tracking-tight text-ink">
                  Hi Maya. One thing to do today.
                </h1>
                <p className="mt-1.5 text-sm leading-6 text-ink-2">
                  {total - finished} {total - finished === 1 ? "item" : "items"} left before Ray can start your return.
                  We&apos;ll tell you when there&apos;s anything else.
                </p>
              </div>
            </div>

            {/* The single call to action. Nothing else on this screen is this size or this colour. */}
            <Card className="mt-6 overflow-hidden border-ink">
              <div className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <div className="eyebrow text-ink-4">Next</div>
                  <h2 className="mt-0.5 font-display text-lg font-semibold tracking-tight text-ink">{primary!.title}</h2>
                  <p className="mt-1 text-sm text-ink-2">{primary!.detail}</p>
                  <p className="mt-2 text-xs text-attn">{dueLabel(primary!.dueDate).text}</p>
                </div>
                <Btn size="lg" variant="primary" onClick={upload} disabled={stage !== null} className="shrink-0">
                  <FileUp className="h-4 w-4" />
                  {stage ? "Uploading…" : "Upload it"}
                </Btn>
              </div>

              <AnimatePresence>
                {stage && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-rule bg-board/50"
                  >
                    <div className="px-5 py-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">{PIPELINE_COPY[stage]}</span>
                        <span className="num text-ink-3">{pct}%</span>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-rule">
                        <motion.div className="h-full bg-ai" animate={{ width: `${pct}%` }} transition={{ duration: 0.35 }} />
                      </div>
                      <p className="mt-2 text-[11px] text-ink-3">
                        You don&apos;t have to wait here. We&apos;ll email you if anything looks off.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>

            {/* Progressive disclosure: everything else is a quiet list until it's relevant. */}
            <div className="mt-6">
              <div className="eyebrow pb-2 text-ink-4">Also on your list</div>
              <div className="divide-y divide-rule overflow-hidden rounded-lg border border-rule bg-paper">
                {tasks.map((t) => {
                  const isDone = localDone[t.id] || t.done;
                  const isPrimary = t.id === primary?.id;
                  return (
                    <div key={t.id} className={cn("flex items-center gap-3 px-4 py-2.5", isPrimary && "bg-board/40")}>
                      <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-full border", isDone ? "border-ok bg-ok" : "border-rule-strong")}>
                        {isDone && <Check className="h-2.5 w-2.5 text-white" />}
                      </span>
                      <span className={cn("min-w-0 flex-1 truncate text-xs", isDone ? "text-ink-4 line-through" : "text-ink")}>{t.title}</span>
                      {!isDone && !isPrimary && <span className="text-[10px] text-ink-4">After this one</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-5 text-center text-[11px] text-ink-4">
              Nothing else is hidden from you. There just isn&apos;t anything else yet.
            </p>
          </motion.div>
        ) : (
          <motion.div key="steady" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            {/* Once onboarding is done the same screen becomes a status page. Same
                furniture, different job — no second product to learn. */}
            <div className="flex items-start gap-5">
              <ProgressRing done={total} total={total} />
              <div className="pt-1">
                <div className="eyebrow text-ink-4">Your 2025 taxes</div>
                <h1 className="mt-1 font-display text-2xl font-bold leading-tight tracking-tight text-ink">
                  You&apos;re done for now.
                </h1>
                <p className="mt-1.5 text-sm leading-6 text-ink-2">
                  Everything we asked for is in. Ray has your return and we&apos;ll come back to you when there&apos;s something to approve.
                </p>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center gap-2">
                <span className="eyebrow text-ink-4">Where your return is</span>
                <StatusBadge stage={ret.stage} audience="client" size="sm" />
              </div>
              <ProgressRail current={ret.stage} audience="client" />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link href={`/returns/${RETURN_ID}/documents`}>
                <Card className="flex h-full items-center gap-3 p-4 hover:border-rule-strong">
                  <FileUp className="h-4 w-4 text-ink-4" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-ink">Your documents</div>
                    <div className="text-[11px] text-ink-3">Everything you&apos;ve sent us, and what we did with it</div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-ink-4" />
                </Card>
              </Link>
              <button onClick={() => openThread(THREADS.find((t) => t.returnId === RETURN_ID)?.id ?? null)} className="text-left">
                <Card className="flex h-full items-center gap-3 p-4 hover:border-rule-strong">
                  <MessageSquare className="h-4 w-4 text-ink-4" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-ink">Ask Ray a question</div>
                    <div className="text-[11px] text-ink-3">Attached to whatever it&apos;s about, not a generic inbox</div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-ink-4" />
                </Card>
              </button>
            </div>

            <Card className="mt-4 border-ai-line bg-ai-soft/40 p-4">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-px h-4 w-4 shrink-0 text-ai" />
                <div>
                  <div className="text-xs font-semibold text-ink">We read your documents automatically</div>
                  <p className="mt-1 text-xs leading-5 text-ink-2">
                    A person checks every number before it goes on your return. Nothing gets filed because software was confident about it.
                  </p>
                </div>
              </div>
            </Card>

            <div className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-rule-strong px-4 py-3">
              <Lock className="h-3.5 w-3.5 shrink-0 text-ink-4" />
              <p className="text-[11px] leading-4 text-ink-3">
                Your accountants keep private working notes on your return. You can see every message addressed to you, and the status of everything, but not their internal notes.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const pct = total ? done / total : 0;
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: 76, height: 76 }}>
      <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90">
        <circle cx="38" cy="38" r={r} fill="none" stroke="#DDE1E7" strokeWidth="6" />
        <motion.circle
          cx="38" cy="38" r={r} fill="none" stroke={pct >= 1 ? "#0E7A50" : "#6E56CF"} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-base font-semibold leading-none text-ink">{done}/{total}</span>
        <span className="eyebrow mt-0.5 text-ink-4">done</span>
      </div>
    </div>
  );
}
