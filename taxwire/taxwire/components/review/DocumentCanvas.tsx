"use client";

import * as React from "react";
import { FACSIMILES } from "@/lib/mock/facsimiles";
import { ExtractedField, TaxDocument } from "@/lib/types";
import { AFFORDANCE } from "@/components/ui/affordance";
import { cn } from "@/lib/utils";
import { Btn } from "@/components/ui/primitives";
import { Minus, Plus } from "lucide-react";

const ASPECT: Record<string, string> = { w2: "17 / 11", "1099nec": "17 / 11", pl: "1 / 1.294", generic: "1 / 1.294" };

export function DocumentCanvas({
  doc, fields, activeId, onHover, onPick,
}: {
  doc: TaxDocument;
  fields: ExtractedField[];
  activeId: string | null;
  onHover: (id: string | null) => void;
  onPick: (id: string) => void;
}) {
  const fac = FACSIMILES[doc.facsimile] ?? FACSIMILES.generic;
  const [zoom, setZoom] = React.useState(100);
  const [page, setPage] = React.useState(1);
  const onPage = fields.filter((f) => f.bbox.page === page);

  return (
    <div className="flex h-full min-h-0 flex-col bg-board/70">
      <div className="flex shrink-0 items-center gap-2 border-b border-rule bg-paper px-3 py-2">
        <span className="eyebrow text-ink-4">Source</span>
        <span className="truncate text-xs font-medium text-ink">{doc.title}</span>
        <div className="flex-1" />
        {doc.pages > 1 && (
          <div className="flex items-center gap-0.5 rounded-md border border-rule p-0.5">
            {Array.from({ length: doc.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p} onClick={() => setPage(p)}
                className={cn("h-5 min-w-[20px] rounded px-1 font-mono text-[10px]",
                  p === page ? "bg-ink text-white" : "text-ink-3 hover:bg-board")}
              >
                {p}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-0.5">
          <Btn size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setZoom((z) => Math.max(60, z - 15))} aria-label="Zoom out">
            <Minus className="h-3 w-3" />
          </Btn>
          <span className="w-9 text-center font-mono text-[10px] text-ink-3">{zoom}%</span>
          <Btn size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={() => setZoom((z) => Math.min(160, z + 15))} aria-label="Zoom in">
            <Plus className="h-3 w-3" />
          </Btn>
        </div>
      </div>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-auto p-5">
        <div className="mx-auto" style={{ width: `${zoom}%`, maxWidth: zoom <= 100 ? "760px" : "none" }}>
          <div
            className="relative rounded-[3px] border border-rule-strong bg-white shadow-[0_2px_10px_rgba(14,17,22,.09)]"
            style={{ aspectRatio: ASPECT[doc.facsimile] ?? "1 / 1.294" }}
          >
            {/* form chrome */}
            <div className="absolute left-[3%] right-[3%] top-[1.5%] flex items-start justify-between">
              <div>
                <div className="font-display text-[11px] font-bold leading-tight tracking-tight text-ink">{fac.header}</div>
                <div className="text-[8px] leading-tight text-ink-3">{fac.subheader}</div>
              </div>
              {fac.corner && (
                <div className="border border-ink px-1.5 py-0.5 font-mono text-[10px] font-bold text-ink">{fac.corner}</div>
              )}
            </div>

            {fac.boxes.map((b) => (
              <div
                key={b.key}
                className={cn(
                  "absolute border-ink/25",
                  doc.facsimile === "pl" ? "border-b border-dotted" : "border",
                  b.rule === "top" && "border-t-2 border-t-ink/60",
                  b.rule === "double" && "border-t-[3px] border-double border-t-ink",
                )}
                style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
              >
                {b.label && doc.facsimile !== "pl" && (
                  <span className="absolute left-[3px] top-[1px] max-w-[92%] truncate text-[7px] leading-[9px] text-ink-3">
                    {b.label}
                  </span>
                )}
                <span
                  className={cn(
                    "absolute inset-x-[4px] bottom-[2px] whitespace-pre-line leading-[11px]",
                    b.mono ? "num" : "",
                    b.align === "right" ? "text-right" : "text-left",
                    b.weight === "bold" ? "font-semibold" : "",
                    b.size === "lg" ? "text-[13px]" : b.size === "sm" ? "text-[8px]" : "text-[10px]",
                    doc.facsimile === "pl" && !b.label ? "text-[8px] tracking-[.1em] text-ink-3" : "text-ink",
                  )}
                >
                  {b.value}
                </span>
                {doc.facsimile === "pl" && b.label && (
                  <span className="absolute bottom-[2px] left-[4px] text-[10px] text-ink">{b.label}</span>
                )}
              </div>
            ))}

            {/* extraction boxes */}
            {onPage.map((f) => {
              const spec = AFFORDANCE[f.state];
              const live = activeId === f.id;
              return (
                <button
                  key={f.id}
                  data-trace-src={f.id}
                  onMouseEnter={() => onHover(f.id)}
                  onMouseLeave={() => onHover(null)}
                  onClick={() => onPick(f.id)}
                  aria-label={`${f.line} ${f.label}`}
                  className={cn(
                    "group absolute rounded-[2px] transition-all duration-150",
                    live ? "z-20 ring-2 ring-ai shadow-[0_0_0_5px_rgba(110,86,207,.14)]" : "ring-1",
                    live ? "bg-ai/10" : "bg-ai/[.045] hover:bg-ai/10",
                    !live && spec.ring,
                  )}
                  style={{
                    left: `${f.bbox.x - 0.4}%`, top: `${f.bbox.y - 0.6}%`,
                    width: `${f.bbox.w + 0.8}%`, height: `${f.bbox.h + 1.2}%`,
                  }}
                >
                  <span
                    className={cn(
                      "absolute -top-[7px] left-0 rounded-[2px] px-1 font-mono text-[8px] font-semibold leading-[11px] transition-opacity",
                      live ? "bg-ai text-white opacity-100" : "bg-ai/85 text-white opacity-0 group-hover:opacity-100",
                    )}
                  >
                    {f.line}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-2 text-center text-[10px] text-ink-4">
            Page {page} of {doc.pages} · {onPage.length} extracted {onPage.length === 1 ? "value" : "values"} on this page
          </p>
        </div>
      </div>
    </div>
  );
}
