"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DocumentCanvas } from "./DocumentCanvas";
import { FieldRail } from "./FieldRail";
import { TraceOverlay } from "./TraceOverlay";
import { AffordanceLegend } from "@/components/ui/affordance";
import { Btn, Popover, PopoverPanel, PopoverTrigger, Skeleton, Tooltip } from "@/components/ui/primitives";
import { Confidence } from "@/components/ui/status";
import { docById, docsForReturn, fieldsForDoc, returnById } from "@/lib/mock/data";
import { getFields } from "@/lib/mock/api";
import { ExtractedField } from "@/lib/types";
import { useApp, usePersona } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CheckCheck, Info, PanelRightClose, PanelRightOpen } from "lucide-react";

export function ReviewWorkspace({ returnId, docId }: { returnId: string; docId: string }) {
  const ret = returnById(returnId);
  const doc = docById(docId);
  const router = useRouter();
  const sp = useSearchParams();
  const persona = usePersona();
  const audience = persona.role === "client" ? "client" : "firm";

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [fields, setFields] = React.useState<ExtractedField[] | null>(null);
  const [wide, setWide] = React.useState(false);

  const hovered = useApp((s) => s.hoveredFieldId);
  const pinned = useApp((s) => s.pinnedFieldId);
  const hoverField = useApp((s) => s.hoverField);
  const pinField = useApp((s) => s.pinField);
  const applyOverride = useApp((s) => s.applyOverride);
  const overrides = useApp((s) => s.fieldOverrides);
  const toast = useApp((s) => s.toast);

  const active = pinned ?? hovered;

  // Deep link: /review/doc-pl?field=f-19 arrives pinned and scrolled to.
  React.useEffect(() => {
    const f = sp.get("field");
    if (f) pinField(f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp.get("field")]);

  React.useEffect(() => {
    let live = true;
    setFields(null);
    getFields(docId).then((f) => { if (live) setFields(f); });
    return () => { live = false; };
  }, [docId]);

  if (!ret || !doc) return <div className="p-8 text-sm text-ink-3">This document isn&apos;t in the system.</div>;

  const siblings = docsForReturn(returnId).filter((d) => d.facsimile !== "generic");
  const all = fieldsForDoc(docId);
  const highConf = all.filter((f) => {
    const st = overrides[f.id]?.state ?? f.state;
    return (st === "ai-suggested") && (f.confidence ?? 0) >= 90;
  });

  const acceptAll = () => {
    const ids = highConf.map((f) => f.id);
    ids.forEach((id) => applyOverride(id, { state: "verified", decidedBy: persona.name, decidedAt: Date.now() }));
    toast(`${ids.length} high-confidence values verified`, "ok", () => ids.forEach((id) => applyOverride(id, { state: "ai-suggested", decidedBy: undefined })));
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-rule bg-paper px-4 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate font-display text-sm font-semibold tracking-tight text-ink">
              {ret.clientName} · {ret.taxYear} Form 1120-S
            </h1>
            <Confidence value={doc.confidence} audience={audience} />
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            {siblings.map((d) => (
              <Link
                key={d.id}
                href={`/returns/${returnId}/review/${d.id}`}
                className={cn(
                  "rounded-full border px-2 py-0.5 text-2xs transition-colors",
                  d.id === docId ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink-2 hover:bg-board",
                )}
              >
                {d.kind}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex-1" />

        <Popover>
          <PopoverTrigger asChild>
            <Btn size="sm" variant="ghost">
              <Info className="h-3.5 w-3.5" /> What the colours mean
            </Btn>
          </PopoverTrigger>
          <PopoverPanel side="bottom" align="end" className="w-[460px] p-4">
            <div className="eyebrow pb-2.5 text-ink-4">Interaction key — the same six states everywhere in the product</div>
            <AffordanceLegend />
          </PopoverPanel>
        </Popover>

        {highConf.length > 0 && (
          <Tooltip label="Only values at 90% confidence or above. Anything the AI is unsure about is never bulk-accepted.">
            <span>
              <Btn size="sm" variant="default" onClick={acceptAll}>
                <CheckCheck className="h-3.5 w-3.5" />
                Verify {highConf.length} high-confidence
              </Btn>
            </span>
          </Tooltip>
        )}

        <Btn size="sm" variant="ghost" onClick={() => setWide((w) => !w)} aria-label="Toggle pane width">
          {wide ? <PanelRightOpen className="h-3.5 w-3.5" /> : <PanelRightClose className="h-3.5 w-3.5" />}
        </Btn>
      </div>

      <div ref={containerRef} className="relative grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[var(--split)]"
        style={{ ["--split" as string]: wide ? "1fr 300px" : "1fr 440px" }}>
        <div className="min-h-0 border-r border-rule">
          <DocumentCanvas
            doc={doc} fields={all} activeId={active}
            onHover={(id) => hoverField(id)}
            onPick={(id) => {
              pinField(id);
              const next = new URLSearchParams(sp.toString());
              if (pinned === id) next.delete("field"); else next.set("field", id);
              router.replace(`/returns/${returnId}/review/${docId}${next.toString() ? `?${next}` : ""}`, { scroll: false });
            }}
          />
        </div>

        <div className="min-h-0">
          {fields === null ? (
            <div className="space-y-3 p-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-7 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <FieldRail
              fields={fields} activeId={active} pinnedId={pinned}
              onHover={(id) => hoverField(id)}
              onPick={(id) => {
                pinField(id);
                const next = new URLSearchParams(sp.toString());
                if (pinned === id) next.delete("field"); else next.set("field", id);
                router.replace(`/returns/${returnId}/review/${docId}${next.toString() ? `?${next}` : ""}`, { scroll: false });
              }}
            />
          )}
        </div>

        <TraceOverlay containerRef={containerRef} activeId={active} pinned={!!pinned} />
      </div>
    </div>
  );
}
