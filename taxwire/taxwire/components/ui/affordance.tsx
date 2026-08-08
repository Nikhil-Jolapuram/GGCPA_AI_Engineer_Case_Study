"use client";

import { FieldState } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Check, Lock, Pencil, Sigma, Sparkles, TriangleAlert } from "lucide-react";
import * as React from "react";

/**
 * Challenge 08 — one table, six states, and nothing in the product may invent a
 * seventh. Colour never carries meaning alone: every state also has a glyph and
 * a word, so this survives greyscale printing and colour-blind users.
 */
export interface AffordanceSpec {
  id: FieldState;
  word: string;
  glyph: React.ComponentType<{ className?: string }>;
  /** What the user is allowed to do. Drives the cursor and the tab order. */
  can: "edit" | "decide" | "open" | "none";
  ring: string;
  fill: string;
  text: string;
  chip: string;
  meaning: string;
}

export const AFFORDANCE: Record<FieldState, AffordanceSpec> = {
  "ai-suggested": {
    id: "ai-suggested", word: "AI", glyph: Sparkles, can: "decide",
    ring: "ring-1 ring-ai-line", fill: "bg-ai-soft", text: "text-ai-deep",
    chip: "bg-ai-soft text-ai-deep ring-1 ring-ai-line",
    meaning: "AI filled this in. Nobody has checked it yet.",
  },
  "needs-approval": {
    id: "needs-approval", word: "Check", glyph: TriangleAlert, can: "decide",
    ring: "ring-1 ring-attn-line", fill: "bg-attn-soft", text: "text-attn",
    chip: "bg-attn-soft text-attn ring-1 ring-attn-line",
    meaning: "AI is unsure, or this contradicts something else. Someone has to decide.",
  },
  verified: {
    id: "verified", word: "Verified", glyph: Check, can: "edit",
    ring: "ring-1 ring-ok-line", fill: "bg-ok-soft", text: "text-ok",
    chip: "bg-ok-soft text-ok ring-1 ring-ok-line",
    meaning: "A person agreed with this value. Their name is on it.",
  },
  editable: {
    id: "editable", word: "Editable", glyph: Pencil, can: "edit",
    ring: "ring-1 ring-rule-strong", fill: "bg-white", text: "text-ink-2",
    chip: "bg-white text-ink-2 ring-1 ring-rule-strong",
    meaning: "Yours to type in. No AI involved.",
  },
  calculated: {
    id: "calculated", word: "Calculated", glyph: Sigma, can: "open",
    ring: "ring-1 ring-rule-strong border-dashed", fill: "bg-board/60", text: "text-ink-2",
    chip: "bg-board text-ink-2 ring-1 ring-rule-strong",
    meaning: "Derived from other lines. Change an input and this follows.",
  },
  locked: {
    id: "locked", word: "Locked", glyph: Lock, can: "none",
    ring: "ring-1 ring-lock-line", fill: "bg-lock-soft", text: "text-lock",
    chip: "bg-lock-soft text-lock ring-1 ring-lock-line",
    meaning: "Can't be changed here, and the tooltip says why.",
  },
};

export const AFFORDANCE_ORDER: FieldState[] = [
  "ai-suggested", "needs-approval", "verified", "editable", "calculated", "locked",
];

export function Tick({ state, className, size = 12 }: { state: FieldState; className?: string; size?: number }) {
  const s = AFFORDANCE[state];
  const G = s.glyph;
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[3px]", s.chip, className)}
      style={{ width: size + 6, height: size + 6 }}
      aria-hidden
    >
      <G className="h-3 w-3" />
    </span>
  );
}

export function StateChip({ state, showWord = true, className }: { state: FieldState; showWord?: boolean; className?: string }) {
  const s = AFFORDANCE[state];
  const G = s.glyph;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 eyebrow", s.chip, className)}>
      <G className="h-3 w-3" />
      {showWord && s.word}
    </span>
  );
}

/** The key. Shown once in the review header, and in the client's help sheet. */
export function AffordanceLegend({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("grid gap-x-5 gap-y-2", compact ? "grid-cols-2" : "grid-cols-3")}>
      {AFFORDANCE_ORDER.map((k) => {
        const s = AFFORDANCE[k];
        return (
          <div key={k} className="flex items-start gap-2">
            <Tick state={k} />
            <div className="min-w-0">
              <div className="text-2xs font-semibold text-ink">{s.word}</div>
              {!compact && <div className="text-2xs leading-4 text-ink-3">{s.meaning}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
