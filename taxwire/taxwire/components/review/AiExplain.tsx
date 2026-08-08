"use client";

import * as React from "react";
import { ExtractedField } from "@/lib/types";
import { Btn, Popover, PopoverPanel, PopoverTrigger } from "@/components/ui/primitives";
import { Confidence } from "@/components/ui/status";
import { cn } from "@/lib/utils";
import { useApp, usePersona } from "@/lib/store";
import { decideOnField } from "@/lib/mock/api";
import { MessageSquarePlus, PencilLine, ScanSearch, Sparkles, TriangleAlert } from "lucide-react";

const SEV = {
  info: { word: "For your information", cls: "bg-ai-soft text-ai-deep ring-ai-line", Icon: Sparkles },
  check: { word: "Worth a look", cls: "bg-attn-soft text-attn ring-attn-line", Icon: ScanSearch },
  conflict: { word: "Conflicts with something", cls: "bg-stop-soft text-stop ring-stop-line", Icon: TriangleAlert },
};

/**
 * Challenge 10. The order here is the argument: what it did, why, what it looked
 * at, what it isn't sure about, and only then the two buttons. Confidence is a
 * band, never a bare percentage, because a bare percentage reads as precision
 * the model does not have.
 */
export function AiExplain({ field, children }: { field: ExtractedField; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState<null | "accept" | "reject">(null);
  const [correcting, setCorrecting] = React.useState(false);
  const [draft, setDraft] = React.useState(field.value);
  const persona = usePersona();
  const audience = persona.role === "client" ? "client" : "firm";
  const applyOverride = useApp((s) => s.applyOverride);
  const clearOverride = useApp((s) => s.clearOverride);
  const toast = useApp((s) => s.toast);
  const openThread = useApp((s) => s.openThread);

  const note = field.aiNote;
  if (!note) return <>{children}</>;
  const S = SEV[note.severity];

  const decide = async (d: "accept" | "reject") => {
    setBusy(d);
    // Optimistic: the value moves the instant you click, then the write confirms.
    applyOverride(field.id, {
      state: d === "accept" ? "verified" : "editable",
      decidedBy: persona.name,
      decidedAt: Date.now(),
      note: d === "accept" ? note.suggestion.accept : note.suggestion.reject,
    });
    setOpen(false);
    try {
      await decideOnField(field.id, d);
      toast(
        d === "accept" ? `${field.line} verified — ${note.suggestion.accept}` : `${field.line} sent back — ${note.suggestion.reject}`,
        d === "accept" ? "ok" : "attn",
        () => clearOverride(field.id),
      );
    } finally {
      setBusy(null);
    }
  };

  // Challenge 10, last bullet: correcting the AI must not cost you your place.
  // The correction happens inside the same popover that explained the suggestion,
  // so the reasoning stays on screen while you overrule it.
  const saveCorrection = async () => {
    const next = draft.trim();
    if (!next || next === field.value) { setCorrecting(false); return; }
    setBusy("accept");
    applyOverride(field.id, {
      state: "verified", value: next, wasValue: field.value,
      decidedBy: persona.name, decidedAt: Date.now(), note: "Corrected by hand",
    });
    setCorrecting(false); setOpen(false);
    try {
      await decideOnField(field.id, "accept");
      toast(`${field.line} corrected to ${next}`, "ok", () => clearOverride(field.id));
    } finally { setBusy(null); }
  };

  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setCorrecting(false); }}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverPanel side="left" align="start" className="w-[420px] p-0">
        <div className="flex items-start gap-2.5 border-b border-rule px-4 py-3">
          <span className={cn("mt-px inline-flex items-center gap-1 rounded px-1.5 py-0.5 eyebrow ring-1", S.cls)}>
            <S.Icon className="h-3 w-3" /> {S.word}
          </span>
          <div className="flex-1" />
          <Confidence value={field.confidence} audience={audience} />
        </div>

        <div className="scrollbar-thin max-h-[62vh] overflow-y-auto px-4 py-3">
          <h4 className="font-display text-sm font-semibold leading-snug tracking-tight text-ink">{note.headline}</h4>
          <p className="mt-1.5 text-xs leading-5 text-ink-2">{note.reasoning}</p>

          <div className="mt-3.5">
            <div className="eyebrow pb-1.5 text-ink-4">What it looked at</div>
            <ul className="space-y-1">
              {note.evidence.map((e, i) => (
                <li key={i} className="flex gap-2 text-2xs leading-4 text-ink-2">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ink-4" />
                  {e}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-3.5 rounded-md border border-dashed border-rule-strong bg-board/50 px-2.5 py-2">
            <div className="eyebrow pb-0.5 text-ink-4">What it isn&apos;t sure about</div>
            <p className="text-2xs leading-4 text-ink-2">{note.uncertainty}</p>
          </div>

          {field.derivation.kind !== "direct" && (
            <div className="mt-3">
              <div className="eyebrow pb-1 text-ink-4">How the number was built</div>
              <div className="rounded-md border border-rule bg-white">
                {field.derivation.inputs.map((inp, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-rule px-2.5 py-1.5 last:border-0">
                    <span className="text-2xs text-ink-2">{inp.label}</span>
                    <span className="num text-2xs text-ink">{inp.value.toLocaleString("en-US")}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between bg-board/60 px-2.5 py-1.5">
                  <span className="eyebrow text-ink-3">{field.derivation.formula}</span>
                  <span className="num text-2xs font-semibold text-ink">{field.value}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {audience === "client" ? (
          <div className="flex items-center gap-2 border-t border-rule bg-board/40 px-3 py-2.5">
            <p className="flex-1 text-[11px] leading-4 text-ink-3">
              Your accountant decides this one. You can add a note if something looks wrong.
            </p>
            <Btn
              size="sm" variant="default"
              onClick={() => { setOpen(false); openThread(field.threadId ?? null, `${field.form} · ${field.line} · ${field.label}`); }}
            >
              <MessageSquarePlus className="h-3.5 w-3.5" /> Add a note
            </Btn>
          </div>
        ) : correcting ? (
          <div className="border-t border-rule bg-board/40 px-3 py-2.5">
            <p className="eyebrow mb-1.5 text-ink-4">Overrule the AI</p>
            <div className="flex items-center gap-2">
              <span className="num shrink-0 text-xs text-ink-4 line-through">{field.value}</span>
              <span className="text-ink-4">&rarr;</span>
              <input
                autoFocus value={draft} onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") saveCorrection(); if (e.key === "Escape") setCorrecting(false); }}
                className="num h-7 w-32 rounded-[5px] border border-ink bg-white px-2 text-right text-xs font-medium text-ink outline-none focus:shadow-aiglow"
                aria-label="Corrected value"
              />
              <div className="flex-1" />
              <Btn size="sm" variant="ghost" onClick={() => setCorrecting(false)}>Cancel</Btn>
              <Btn size="sm" variant="ok" disabled={busy !== null} onClick={saveCorrection}>Save</Btn>
            </div>
            <p className="mt-1.5 text-[10px] leading-4 text-ink-3">
              Your number wins. We keep what the AI read so the line can still be traced back.
            </p>
          </div>
        ) : (
        <div className="flex items-center gap-2 border-t border-rule bg-board/40 px-3 py-2.5">
          <Btn size="sm" variant="ok" disabled={busy !== null} onClick={() => decide("accept")}>
            {busy === "accept" ? "Saving…" : note.suggestion.accept}
          </Btn>
          <Btn size="sm" variant="default" disabled={busy !== null} onClick={() => decide("reject")}>
            {note.suggestion.reject}
          </Btn>
          <div className="flex-1" />
          <Btn
            size="sm" variant="ghost" aria-label="Discuss this"
            onClick={() => { setOpen(false); openThread(field.threadId ?? null, `${field.form} · ${field.line} · ${field.label}`); }}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
          </Btn>
          <Btn size="sm" variant="ghost" onClick={() => { setDraft(field.value); setCorrecting(true); }} title="Type the right number yourself">
            <PencilLine className="h-3.5 w-3.5" />
          </Btn>
        </div>
        )}
      </PopoverPanel>
    </Popover>
  );
}
