"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { railFor } from "@/lib/nav";
import { usePersona, useApp } from "@/lib/store";
import { TASKS, THREADS } from "@/lib/mock/collab";
import { cn } from "@/lib/utils";
import { Icon } from "./icons";
import { Tooltip } from "@/components/ui/primitives";

export function GlobalRail() {
  const persona = usePersona();
  const pathname = usePathname();
  const items = railFor(persona.role);
  const isClient = persona.role === "client";

  const unread = THREADS.filter((t) => t.unread && (isClient ? t.visibility === "shared" : true)).length;
  const tasks = TASKS.filter((t) => !t.done && (isClient ? t.owner === "client" : t.owner === "firm")).length;
  const ctx = { flags: 3, unread, tasks };

  return (
    <nav
      aria-label="Main"
      className="z-40 flex w-[56px] shrink-0 flex-col items-center gap-1 border-r border-rail-line bg-rail py-3"
    >
      <Link href={isClient ? "/start" : "/dashboard"} className="mb-3 flex h-8 w-8 items-center justify-center" aria-label="Taxwire home">
        <Mark />
      </Link>

      {items.map((it) => {
        const active = pathname === it.href.split("?")[0] || pathname.startsWith(it.href.split("?")[0] + "/");
        const badge = it.badge?.(ctx);
        return (
          <Tooltip key={it.key} label={it.label} side="right">
            <Link
              href={it.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
                active ? "bg-rail-hi text-white" : "text-white/45 hover:bg-rail-hi/60 hover:text-white/85",
              )}
            >
              <Icon name={it.icon} className="h-[18px] w-[18px]" />
              {active && <span className="absolute -left-[9px] h-5 w-[3px] rounded-r bg-white" />}
              {badge ? (
                <span className="absolute right-1 top-1 min-w-[15px] rounded-full bg-attn px-1 text-center font-mono text-[9px] font-bold leading-[15px] text-white">
                  {badge}
                </span>
              ) : null}
            </Link>
          </Tooltip>
        );
      })}

      <div className="flex-1" />
      <RailScopeMark />
    </nav>
  );
}

function Mark() {
  // A wire between two points: the source document and the return line.
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
      <rect x="1" y="1" width="26" height="26" rx="7" fill="#6E56CF" />
      <path d="M8 19.5c0-5 3.2-5 6-5s6 0 6-5" stroke="white" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <circle cx="8" cy="19.5" r="2.6" fill="white" />
      <rect x="17.4" y="7" width="5.2" height="5.2" rx="1.2" fill="white" />
    </svg>
  );
}

function RailScopeMark() {
  const persona = usePersona();
  const scope = useApp((s) => s.scope);
  const personal = scope === "personal";
  if (!persona.personalReturnId) return null;
  return (
    <Tooltip label={personal ? "You're in your own personal return" : "Firm workspace"} side="right">
      <span
        className={cn(
          "mb-1 flex h-7 w-7 items-center justify-center rounded-md font-mono text-[10px] font-bold",
          personal ? "bg-attn text-white" : "bg-rail-hi text-white/50",
        )}
      >
        {personal ? "ME" : "KV"}
      </span>
    </Tooltip>
  );
}
