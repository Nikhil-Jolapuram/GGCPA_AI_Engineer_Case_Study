"use client";

import * as React from "react";

/**
 * The signature interaction. When a return line is live, an actual wire is drawn
 * from the value on the right to the box it came from on the left. Highlighting
 * both ends is the common solution; drawing the connection is the thing a CPA
 * remembers, because "where did this come from" is answered by a line they can
 * follow with their eye rather than two things going yellow at once.
 */
export function TraceOverlay({
  containerRef, activeId, pinned,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  activeId: string | null;
  pinned: boolean;
}) {
  const [geo, setGeo] = React.useState<{ d: string; sx: number; sy: number; tx: number; ty: number } | null>(null);
  const raf = React.useRef<number | null>(null);

  const measure = React.useCallback(() => {
    const c = containerRef.current;
    if (!c || !activeId) { setGeo(null); return; }
    const src = c.querySelector<HTMLElement>(`[data-trace-src="${activeId}"]`);
    const tgt = c.querySelector<HTMLElement>(`[data-trace-tgt="${activeId}"]`);
    if (!src || !tgt) { setGeo(null); return; }

    const cb = c.getBoundingClientRect();
    const a = src.getBoundingClientRect();
    const b = tgt.getBoundingClientRect();

    // Both ends must actually be on screen, otherwise the wire lies about position.
    if (a.bottom < cb.top || a.top > cb.bottom || b.bottom < cb.top || b.top > cb.bottom) { setGeo(null); return; }

    const sx = a.right - cb.left;
    const sy = a.top + a.height / 2 - cb.top;
    const tx = b.left - cb.left;
    const ty = b.top + b.height / 2 - cb.top;
    const mid = sx + (tx - sx) / 2;

    setGeo({ d: `M ${sx} ${sy} C ${mid} ${sy} ${mid} ${ty} ${tx} ${ty}`, sx, sy, tx, ty });
  }, [containerRef, activeId]);

  React.useEffect(() => {
    if (!activeId) { setGeo(null); return; }
    const loop = () => { measure(); raf.current = requestAnimationFrame(loop); };
    raf.current = requestAnimationFrame(loop);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [measure, activeId]);

  if (!geo) return null;

  return (
    <svg className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible" aria-hidden>
      <path d={geo.d} fill="none" stroke="#6E56CF" strokeWidth={1.5} strokeOpacity={0.9}
        strokeDasharray={pinned ? "0" : "5 4"} className={pinned ? "" : "animate-dashflow"} />
      <circle cx={geo.sx} cy={geo.sy} r={3.5} fill="#fff" stroke="#6E56CF" strokeWidth={1.5} />
      <circle cx={geo.tx} cy={geo.ty} r={3.5} fill="#6E56CF" />
    </svg>
  );
}
