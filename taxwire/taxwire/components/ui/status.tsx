"use client";

import * as React from "react";
import { ActionOwner, Stage } from "@/lib/types";
import { STAGES, stage as stageOf } from "@/lib/mock/data";
import { cn } from "@/lib/utils";
import { Tooltip } from "./primitives";
import { Building2, CircleCheck, Landmark, User } from "lucide-react";

/**
 * Challenge 06 — the same component renders for a client and for a reviewer.
 * The label and the owner are identical in both cases; that is the whole point.
 * `audience="firm"` adds one extra line of internal detail on hover and nothing
 * else, so the two audiences can never end up with different mental models.
 */

const OWNER: Record<ActionOwner, { word: string; icon: React.ComponentType<{ className?: string }>; cls: string }> = {
  client: { word: "You", icon: User, cls: "bg-attn-soft text-attn ring-attn-line" },
  firm: { word: "Your accountant", icon: Building2, cls: "bg-ai-soft text-ai-deep ring-ai-line" },
  irs: { word: "IRS", icon: Landmark, cls: "bg-ok-soft text-ok ring-ok-line" },
};

export function OwnerPill({ owner, audience, className }: { owner: ActionOwner; audience: "client" | "firm"; className?: string }) {
  const o = OWNER[owner];
  const Icon = o.icon;
  const word = audience === "firm" ? { client: "Client", firm: "Us", irs: "IRS" }[owner] : o.word;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 eyebrow ring-1", o.cls, className)}>
      <Icon className="h-2.5 w-2.5" />
      {word}
    </span>
  );
}

export function StatusBadge({
  stage, audience, size = "md", showOwner = true,
}: { stage: Stage; audience: "client" | "firm"; size?: "sm" | "md"; showOwner?: boolean }) {
  const s = stageOf(stage);
  const body = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[5px] border border-rule bg-white font-medium text-ink",
        size === "sm" ? "h-5 px-1.5 text-2xs" : "h-6 px-2 text-xs",
        audience === "firm" && "cursor-help",
      )}
    >
      <StageDot stage={stage} />
      {s.label}
    </span>
  );

  return (
    <span className="inline-flex items-center gap-1.5">
      {audience === "firm" ? (
        <Tooltip
          label={
            <span className="block">
              <span className="block font-semibold">{s.firmLine}</span>
              <span className="mt-1 block font-mono text-[10px] leading-4 text-white/70">{s.internal}</span>
            </span>
          }
        >
          {body}
        </Tooltip>
      ) : (
        body
      )}
      {showOwner && <OwnerPill owner={s.owner} audience={audience} />}
    </span>
  );
}

export function StageDot({ stage }: { stage: Stage }) {
  const i = stageOf(stage).index;
  const filled = stage === "filed";
  return (
    <span className="relative inline-flex h-2.5 w-2.5 items-center justify-center" aria-hidden>
      {filled ? (
        <CircleCheck className="h-2.5 w-2.5 text-ok" />
      ) : (
        <>
          <span className="absolute h-2.5 w-2.5 rounded-full border border-rule-strong" />
          <span
            className="absolute rounded-full bg-ink"
            style={{ width: 6, height: 6, clipPath: `inset(0 ${100 - (i / 5) * 100}% 0 0)` }}
          />
        </>
      )}
    </span>
  );
}

/** The horizontal tracker. Client gets five words; the firm gets the same five plus detail. */
export function ProgressRail({ current, audience }: { current: Stage; audience: "client" | "firm" }) {
  const idx = stageOf(current).index;
  return (
    <ol className="flex w-full items-stretch gap-px overflow-hidden rounded-md border border-rule bg-rule">
      {STAGES.map((s) => {
        const done = s.index < idx;
        const active = s.index === idx;
        return (
          <li key={s.id} className="min-w-0 flex-1">
            <div
              className={cn(
                "h-full px-2.5 py-2",
                done && "bg-ok-soft",
                active && "bg-white ring-1 ring-inset ring-ink",
                !done && !active && "bg-white/55",
              )}
            >
              <div className="flex items-center gap-1">
                <span className={cn("h-1.5 w-1.5 rounded-full", done ? "bg-ok" : active ? "bg-ink" : "bg-rule-strong")} />
                <span className={cn("truncate text-2xs font-semibold", done ? "text-ok" : active ? "text-ink" : "text-ink-4")}>
                  {s.label}
                </span>
              </div>
              {active && (
                <p className="mt-1 line-clamp-2 text-2xs leading-4 text-ink-3">
                  {audience === "client" ? s.clientLine : s.firmLine}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Challenge 10 — a raw percentage is precise and useless to someone who can't
 * calibrate it, so clients see a band and firm users see the number underneath.
 */
export function Confidence({ value, audience, showWord = true }: { value: number | null; audience: "client" | "firm"; showWord?: boolean }) {
  if (value === null) return <span className="text-2xs text-ink-4">—</span>;
  const band = value >= 90 ? 3 : value >= 70 ? 2 : 1;
  const word = band === 3 ? "High" : band === 2 ? "Medium" : "Low";
  const tone = band === 3 ? "bg-ok" : band === 2 ? "bg-attn" : "bg-stop";
  const textTone = band === 3 ? "text-ok" : band === 2 ? "text-attn" : "text-stop";

  const meter = (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-end gap-[2px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={cn("w-[3px] rounded-[1px]", i < band ? tone : "bg-rule-strong")}
            style={{ height: 5 + i * 3 }}
          />
        ))}
      </span>
      {showWord && <span className={cn("eyebrow", textTone)}>{word}</span>}
    </span>
  );

  if (audience === "client") return meter;
  return (
    <Tooltip label={<span>Extraction confidence {value}%. Below 70% we ask a person to decide before the value counts.</span>}>
      <span className="cursor-help">{meter}</span>
    </Tooltip>
  );
}
