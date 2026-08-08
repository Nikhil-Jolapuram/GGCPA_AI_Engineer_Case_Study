"use client";

import * as React from "react";
import * as Pop from "@radix-ui/react-popover";
import * as Tip from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded bg-board", className)}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
    </div>
  );
}

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-lg border border-rule bg-paper shadow-card", className)} {...rest}>
      {children}
    </div>
  );
}

export function SectionLabel({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 pb-2">
      <h2 className="eyebrow text-ink-3">{children}</h2>
      {right}
    </div>
  );
}

export function Btn({
  variant = "default", size = "md", className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "ghost" | "ai" | "danger" | "ok";
  size?: "sm" | "md" | "lg";
}) {
  const sizes = { sm: "h-7 px-2.5 text-2xs", md: "h-8 px-3 text-xs", lg: "h-11 px-5 text-sm" }[size];
  const variants = {
    default: "bg-white text-ink border border-rule-strong hover:bg-board",
    primary: "bg-ink text-white hover:bg-ink-2 border border-ink",
    ghost: "text-ink-2 hover:bg-board border border-transparent",
    ai: "bg-ai text-white hover:bg-ai-deep border border-ai",
    ok: "bg-ok text-white hover:brightness-95 border border-ok",
    danger: "bg-white text-stop border border-stop-line hover:bg-stop-soft",
  }[variant];
  return (
    <button
      className={cn(
        "inline-flex select-none items-center justify-center gap-1.5 rounded-[5px] font-medium transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-45", sizes, variants, className,
      )}
      {...rest}
    />
  );
}

export function Tooltip({ label, children, side = "top" }: { label: React.ReactNode; children: React.ReactNode; side?: "top" | "bottom" | "left" | "right" }) {
  return (
    <Tip.Provider delayDuration={220}>
      <Tip.Root>
        <Tip.Trigger asChild>{children}</Tip.Trigger>
        <Tip.Portal>
          <Tip.Content
            side={side} sideOffset={6}
            className="z-[70] max-w-[280px] rounded-md bg-ink px-2.5 py-1.5 text-2xs leading-4 text-white shadow-pop"
          >
            {label}
            <Tip.Arrow className="fill-ink" />
          </Tip.Content>
        </Tip.Portal>
      </Tip.Root>
    </Tip.Provider>
  );
}

export const Popover = Pop.Root;
export const PopoverTrigger = Pop.Trigger;
export const PopoverAnchor = Pop.Anchor;

export function PopoverPanel({
  className, children, side = "left", align = "start", sideOffset = 10,
}: {
  className?: string; children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right"; align?: "start" | "center" | "end"; sideOffset?: number;
}) {
  return (
    <Pop.Portal>
      <Pop.Content
        side={side} align={align} sideOffset={sideOffset} collisionPadding={16}
        className={cn("z-[80] w-[380px] rounded-lg border border-rule bg-paper shadow-pop", className)}
      >
        {children}
      </Pop.Content>
    </Pop.Portal>
  );
}

export function Avatar({ initials, tone = "ink", size = 24 }: { initials: string; tone?: "ink" | "ai" | "ok"; size?: number }) {
  const tones = { ink: "bg-ink text-white", ai: "bg-ai text-white", ok: "bg-ok text-white" }[tone];
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold", tones)}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials}
    </span>
  );
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-rule-strong bg-white px-1 py-px font-mono text-[10px] text-ink-3 shadow-[0_1px_0_#DDE1E7]">
      {children}
    </kbd>
  );
}

export function EmptyState({ icon: Icon, title, body, action }: {
  icon: React.ComponentType<{ className?: string }>; title: string; body: string; action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-rule-strong bg-white/60 px-6 py-14 text-center">
      <Icon className="mb-3 h-6 w-6 text-ink-4" />
      <div className="font-display text-sm font-semibold text-ink">{title}</div>
      <p className="mt-1 max-w-sm text-xs leading-5 text-ink-3">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
