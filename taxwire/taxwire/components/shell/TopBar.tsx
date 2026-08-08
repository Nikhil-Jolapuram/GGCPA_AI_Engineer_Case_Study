"use client";

import * as React from "react";
import Link from "next/link";
import { Breadcrumbs } from "./Breadcrumbs";
import { RoleSwitcher } from "./RoleSwitcher";
import { AffordanceLegend } from "@/components/ui/affordance";
import { CommandPalette } from "./CommandPalette";
import { useApp, usePersona } from "@/lib/store";
import { THREADS } from "@/lib/mock/collab";
import { Btn, Kbd, Tooltip } from "@/components/ui/primitives";
import { Bell, Search } from "lucide-react";
import { cn, relTime } from "@/lib/utils";
import { Popover, PopoverPanel, PopoverTrigger } from "@/components/ui/primitives";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

export function TopBar() {
  const [cmd, setCmd] = React.useState(false);

  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd((v) => !v); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  return (
    <header className="z-30 flex h-12 shrink-0 items-center gap-3 border-b border-rule bg-paper/85 px-3 backdrop-blur">
      <React.Suspense fallback={<div className="h-4 w-40 rounded bg-board" />}>
        <Breadcrumbs />
      </React.Suspense>

      <div className="flex-1" />

      <button
        onClick={() => setCmd(true)}
        className="hidden items-center gap-2 rounded-md border border-rule bg-white py-1.5 pl-2 pr-1.5 text-xs text-ink-3 hover:bg-board sm:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="pr-8">Search</span>
        <Kbd>⌘K</Kbd>
      </button>

      <React.Suspense fallback={null}>
        <LegendButton />
        <Notifications />
      </React.Suspense>
      <RoleSwitcher />
      <CommandPalette open={cmd} onOpenChange={setCmd} />
    </header>
  );
}

/**
 * Challenge 04 — the notification is the classic way to lose your place, so
 * this is the one control in the app that records where you were before it
 * takes you somewhere else.
 */
function Notifications() {
  const persona = usePersona();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const setReturnTo = useApp((s) => s.setReturnTo);
  const trail = useApp((s) => s.trail);
  const [open, setOpen] = React.useState(false);

  const visible = THREADS.filter((t) => (persona.role === "client" ? t.visibility === "shared" : true));
  const unread = visible.filter((t) => t.unread);

  const jump = (href: string) => {
    const here = trail[trail.length - 1];
    if (here) setReturnTo({ href: pathname + (sp.toString() ? `?${sp}` : ""), label: here.label, context: here.context });
    setOpen(false);
    router.push(href);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-white hover:bg-board" aria-label="Notifications">
          <Bell className="h-3.5 w-3.5 text-ink-2" />
          {unread.length > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-attn" />}
        </button>
      </PopoverTrigger>
      <PopoverPanel side="bottom" align="end" className="w-[380px] p-0">
        <div className="flex items-center justify-between border-b border-rule px-3 py-2">
          <span className="eyebrow text-ink-3">Needs your attention</span>
          <Link href="/messages" onClick={() => setOpen(false)} className="text-2xs text-ai-deep hover:underline">
            All messages
          </Link>
        </div>
        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {visible.slice(0, 5).map((t) => (
            <button
              key={t.id}
              onClick={() => jump(`/messages?thread=${t.id}`)}
              className="flex w-full gap-2.5 rounded-md p-2 text-left hover:bg-board/70"
            >
              <span className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", t.unread ? "bg-attn" : "bg-transparent")} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink">{t.subject}</span>
                <span className="block truncate text-2xs text-ink-3">{t.anchor.label}</span>
                <span className="mt-1 flex items-center gap-1.5">
                  {t.visibility === "internal" && <span className="eyebrow rounded bg-board px-1 text-ink-3">Internal</span>}
                  <span className="text-[10px] text-ink-4">{relTime(t.updatedAt)}</span>
                </span>
              </span>
            </button>
          ))}
        </div>
        <div className="border-t border-rule px-3 py-2">
          <Tooltip label="Opening one of these records where you are now, so you can get back in one click.">
            <p className="cursor-help text-[11px] text-ink-3">Opening a message keeps your place.</p>
          </Tooltip>
        </div>
      </PopoverPanel>
    </Popover>
  );
}

export function Toasts() {
  const toasts = useApp((s) => s.toasts);
  const dismiss = useApp((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-center gap-3 rounded-lg border px-3 py-2 text-xs shadow-pop",
            t.tone === "ok" && "border-ok-line bg-ok-soft text-ok",
            t.tone === "attn" && "border-attn-line bg-attn-soft text-attn",
            t.tone === "ai" && "border-ai-line bg-ai-soft text-ai-deep",
          )}
        >
          <span className="font-medium">{t.text}</span>
          {t.undo && (
            <Btn size="sm" variant="ghost" className="h-6 px-1.5 underline" onClick={() => { t.undo?.(); dismiss(t.id); }}>
              Undo
            </Btn>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Challenge 8. The legend lives in the chrome, not on one screen, because a
 * visual system you can only find in the review pane is not a system.
 */
function LegendButton() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex h-8 items-center gap-1.5 rounded-md border border-rule bg-white px-2 text-2xs text-ink-2 hover:bg-board"
          aria-label="What the colours and marks mean"
        >
          <span className="h-2 w-2 rounded-full bg-ai" />
          <span className="hidden sm:inline">Legend</span>
        </button>
      </PopoverTrigger>
      <PopoverPanel align="end" className="w-[330px] p-0">
        <div className="border-b border-rule px-3 py-2">
          <p className="eyebrow text-ink-4">What the marks mean</p>
          <p className="mt-0.5 text-[11px] leading-4 text-ink-3">
            These six states are the whole vocabulary. They mean the same thing on a return line, a task, and a document.
          </p>
        </div>
        <div className="px-3 py-2.5"><AffordanceLegend compact /></div>
      </PopoverPanel>
    </Popover>
  );
}
