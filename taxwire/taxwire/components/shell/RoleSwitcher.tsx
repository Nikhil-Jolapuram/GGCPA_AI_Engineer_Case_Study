"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PERSONAS } from "@/lib/mock/data";
import { useApp, usePersona, roleLabel } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Avatar, Popover, PopoverPanel, PopoverTrigger } from "@/components/ui/primitives";
import { Briefcase, Check, ChevronDown, UserRound } from "lucide-react";

/**
 * Challenge 05 — two different kinds of switching, deliberately not the same
 * control. Changing *who you are* is a demo affordance. Changing *which hat you
 * are wearing* (firm vs. your own personal return) is a real product feature and
 * only appears for the one persona who has both.
 */
export function RoleSwitcher() {
  const persona = usePersona();
  const setPersona = useApp((s) => s.setPersona);
  const scope = useApp((s) => s.scope);
  const setScope = useApp((s) => s.setScope);
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-2 rounded-md border border-rule bg-white py-1 pl-1 pr-1.5 hover:bg-board">
          <Avatar initials={persona.initials} tone={scope === "personal" ? "ai" : "ink"} size={22} />
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-[11px] font-semibold text-ink">{persona.name}</span>
            <span className="block text-[10px] text-ink-3">
              {scope === "personal" ? "Personal return" : roleLabel(persona.role)}
            </span>
          </span>
          <ChevronDown className="h-3 w-3 text-ink-4" />
        </button>
      </PopoverTrigger>

      <PopoverPanel side="bottom" align="end" className="w-[318px] p-0">
        {persona.personalReturnId && (
          <div className="border-b border-rule p-2">
            <div className="eyebrow px-1.5 pb-1.5 text-ink-4">You wear two hats here</div>
            <div className="grid grid-cols-2 gap-1">
              <ScopeBtn
                active={scope === "firm"} icon={Briefcase} label="Firm work"
                sub="412 returns" onClick={() => { setScope("firm"); setOpen(false); router.push("/dashboard"); }}
              />
              <ScopeBtn
                active={scope === "personal"} icon={UserRound} label="My own return"
                sub="Whitfield, Dana"
                onClick={() => { setScope("personal"); setOpen(false); router.push(`/returns/${persona.personalReturnId}`); }}
              />
            </div>
            <p className="px-1.5 pt-2 text-[11px] leading-4 text-ink-3">
              In your own return you are a client. Reviewer tools and internal notes are hidden, and you can&apos;t sign off on it.
            </p>
          </div>
        )}

        <div className="p-2">
          <div className="eyebrow px-1.5 pb-1.5 text-ink-4">Demo · switch persona</div>
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setPersona(p.id);
                setOpen(false);
                router.push(p.role === "client" ? "/start" : "/dashboard");
              }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-md px-1.5 py-1.5 text-left hover:bg-board",
                p.id === persona.id && "bg-board",
              )}
            >
              <Avatar initials={p.initials} size={26} tone={p.role === "client" ? "ai" : "ink"} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-ink">{p.name}</span>
                <span className="block truncate text-[11px] text-ink-3">{roleLabel(p.role)} · {p.scopeLabel}</span>
              </span>
              {p.id === persona.id && <Check className="h-3.5 w-3.5 text-ok" />}
            </button>
          ))}
        </div>
      </PopoverPanel>
    </Popover>
  );
}

function ScopeBtn({ active, icon: I, label, sub, onClick }: {
  active: boolean; icon: React.ComponentType<{ className?: string }>; label: string; sub: string; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md border px-2 py-2 text-left transition-colors",
        active ? "border-ink bg-ink text-white" : "border-rule bg-white hover:bg-board",
      )}
    >
      <I className={cn("mb-1 h-3.5 w-3.5", active ? "text-white" : "text-ink-4")} />
      <span className="block text-[11px] font-semibold">{label}</span>
      <span className={cn("block text-[10px]", active ? "text-white/65" : "text-ink-3")}>{sub}</span>
    </button>
  );
}
