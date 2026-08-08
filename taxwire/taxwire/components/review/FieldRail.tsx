"use client";

import * as React from "react";
import { ExtractedField, FieldState } from "@/lib/types";
import { AFFORDANCE, StateChip, Tick } from "@/components/ui/affordance";
import { Confidence } from "@/components/ui/status";
import { AiExplain } from "./AiExplain";
import { Btn, Tooltip } from "@/components/ui/primitives";
import { useApp, usePersona } from "@/lib/store";
import { cn } from "@/lib/utils";
import { threadsForAnchor } from "@/lib/mock/collab";
import { HelpCircle, Lock, MessageSquare, Pin, ScanLine } from "lucide-react";

export function FieldRail({
  fields, activeId, pinnedId, onHover, onPick,
}: {
  fields: ExtractedField[];
  activeId: string | null;
  pinnedId: string | null;
  onHover: (id: string | null) => void;
  onPick: (id: string) => void;
}) {
  const overrides = useApp((s) => s.fieldOverrides);
  const persona = usePersona();
  const audience = persona.role === "client" ? "client" : "firm";
  const [filter, setFilter] = React.useState<"all" | "decide" | "ai" | "done">("all");
  const openRail = useApp((s) => s.openThread);

  const resolved = fields.map((f) => ({ ...f, state: overrides[f.id]?.state ?? f.state, value: overrides[f.id]?.value ?? f.value }));
  const clearOverride = useApp((s) => s.clearOverride);
  const needs = resolved.filter((f) => f.state === "needs-approval" || f.state === "ai-suggested").length;

  const shown = resolved.filter((f) => {
    if (filter === "decide") return f.state === "needs-approval";
    if (filter === "ai") return f.state === "ai-suggested" || f.state === "needs-approval";
    if (filter === "done") return f.state === "verified" || f.state === "locked";
    return true;
  });

  return (
    <div className="flex h-full min-h-0 flex-col bg-paper">
      <div className="shrink-0 border-b border-rule px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="eyebrow text-ink-4">Return lines</span>
          <div className="flex-1" />
          <span className="text-2xs text-ink-3">
            <span className="num font-semibold text-ink">{needs}</span> need a decision
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {([
            ["all", `All ${resolved.length}`],
            ["decide", "Needs a decision"],
            ["ai", "AI touched it"],
            ["done", "Settled"],
          ] as const).map(([k, label]) => (
            <button
              key={k} onClick={() => setFilter(k)}
              className={cn(
                "rounded-full border px-2 py-0.5 text-2xs transition-colors",
                filter === k ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink-2 hover:bg-board",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        {resolved.length === 0 && (
          <div className="px-5 py-10 text-center">
            <ScanLine className="mx-auto mb-2 h-5 w-5 text-ink-4" />
            <p className="text-xs font-semibold text-ink">No template matched this document</p>
            <p className="mx-auto mt-1 max-w-[240px] text-2xs leading-4 text-ink-3">
              We can read it, but we don&apos;t know what kind of form it is, so nothing was matched to a return line. Key the
              values in by hand, or tell us what it is.
            </p>
            <div className="mt-3 flex justify-center gap-1.5">
              <Btn size="sm" variant="default">Key it in manually</Btn>
              <Btn size="sm" variant="ghost" onClick={() => openRail(null, "This document")}>Ask about it</Btn>
            </div>
          </div>
        )}
        {resolved.length > 0 && shown.length === 0 && (
          <p className="px-4 py-10 text-center text-xs text-ink-3">Nothing in this filter. Everything here is settled.</p>
        )}
        {shown.map((f) => (
          <FieldRow
            key={f.id} field={f as ExtractedField}
            active={activeId === f.id} pinned={pinnedId === f.id}
            audience={audience}
            decidedBy={overrides[f.id]?.decidedBy}
            wasValue={overrides[f.id]?.wasValue}
            onRevert={() => clearOverride(f.id)}
            onHover={onHover} onPick={onPick}
          />
        ))}
      </div>
    </div>
  );
}

function FieldRow({
  field, active, pinned, audience, decidedBy, wasValue, onRevert, onHover, onPick,
}: {
  field: ExtractedField; active: boolean; pinned: boolean;
  audience: "client" | "firm"; decidedBy?: string; wasValue?: string; onRevert?: () => void;
  onHover: (id: string | null) => void; onPick: (id: string) => void;
}) {
  const spec = AFFORDANCE[field.state];
  const openThread = useApp((s) => s.openThread);
  const threads = threadsForAnchor("field", field.id);
  const editable = spec.can === "edit";
  const [value, setValue] = React.useState(field.value);
  React.useEffect(() => setValue(field.value), [field.value]);

  const delta = field.priorYear
    ? Math.round(((num(field.value) - num(field.priorYear)) / Math.max(1, num(field.priorYear))) * 100)
    : null;

  return (
    <div
      onMouseEnter={() => onHover(field.id)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        "group relative border-b border-rule px-3 py-2.5 transition-colors",
        active ? "bg-ai-soft/40" : "hover:bg-board/40",
        pinned && "bg-ai-soft/55",
      )}
    >
      {active && <span className="absolute inset-y-0 left-0 w-[2px] bg-ai" />}

      <div className="flex items-start gap-2.5">
        <button
          onClick={() => onPick(field.id)}
          className="mt-0.5 shrink-0 text-left"
          aria-label={pinned ? "Unpin this trace" : "Pin this trace"}
        >
          <span className="num block text-[10px] font-semibold text-ink-3">{field.line}</span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-medium text-ink">{field.label}</span>
            {pinned && <Pin className="h-3 w-3 shrink-0 fill-ai text-ai" />}
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            {/* The value itself carries the affordance. Its border tells you what you may do to it. */}
            <div
              data-trace-tgt={field.id}
              className={cn(
                "flex h-7 min-w-[124px] items-center gap-1.5 rounded-[5px] px-2",
                spec.fill, spec.ring,
                active && "shadow-aiglow",
              )}
            >
              <Tick state={field.state} size={10} />
              {editable ? (
                <input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="num w-full bg-transparent text-right text-xs font-medium text-ink outline-none"
                  aria-label={`${field.label} value`}
                />
              ) : (
                <span className={cn("num w-full text-right text-xs font-medium", spec.text)}>{field.value}</span>
              )}
            </div>

            {delta !== null && Math.abs(delta) >= 5 && (
              <Tooltip label={`2024: ${field.priorYear}`}>
                <span className={cn("num cursor-help text-[10px]", delta > 0 ? "text-ink-3" : "text-attn")}>
                  {delta > 0 ? "+" : ""}{delta}% vs 24
                </span>
              </Tooltip>
            )}

            <div className="flex-1" />

            {field.state === "locked" && field.lockedReason && (
              <Tooltip label={field.lockedReason}>
                <span className="cursor-help"><Lock className="h-3 w-3 text-lock" /></span>
              </Tooltip>
            )}

            {field.aiNote && (
              <AiExplain field={field}>
                <button
                  className={cn(
                    "inline-flex h-6 items-center gap-1 rounded-[5px] border px-1.5 text-2xs font-medium transition-colors",
                    field.state === "needs-approval"
                      ? "border-attn-line bg-attn-soft text-attn hover:bg-attn-soft/70"
                      : "border-rule bg-white text-ink-3 opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
                  )}
                >
                  <HelpCircle className="h-3 w-3" />
                  {field.state === "needs-approval" ? "Why flagged?" : "Why?"}
                </button>
              </AiExplain>
            )}

            <button
              onClick={() => openThread(threads[0]?.id ?? null, `${field.form} · ${field.line} · ${field.label}`)}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-[5px] border px-1.5 text-2xs",
                threads.length
                  ? "border-rule bg-white text-ink-2"
                  : "border-transparent text-ink-4 opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
              )}
              aria-label="Conversation about this line"
            >
              <MessageSquare className="h-3 w-3" />
              {threads.length || ""}
            </button>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <StateChip state={field.state} />
            {field.confidence !== null && field.state !== "verified" && field.state !== "locked" && (
              <Confidence value={field.confidence} audience={audience} />
            )}
            {wasValue && (
              <span className="text-[10px] text-ink-3">
                AI read <span className="num line-through">{wasValue}</span> ·{" "}
                <button onClick={onRevert} className="underline decoration-dotted underline-offset-2 hover:text-ink">
                  put it back
                </button>
              </span>
            )}
            {decidedBy && !wasValue && <span className="text-[10px] text-ok">Verified by {decidedBy}</span>}
            {!decidedBy && field.state === "verified" && <span className="text-[10px] text-ink-4">Verified by Ray Delgado</span>}
            {field.derivation.kind !== "direct" && (
              <span className="truncate text-[10px] text-ink-4">{field.derivation.formula}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function num(s: string) { return Number(s.replace(/[^0-9.-]/g, "")) || 0; }

export function stateOrder(s: FieldState) {
  return ["needs-approval", "ai-suggested", "calculated", "editable", "verified", "locked"].indexOf(s);
}
