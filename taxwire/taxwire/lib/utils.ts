import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * The demo runs on a frozen clock. Real `Date.now()` would make server and
 * client markup disagree and produce hydration warnings, and "due in 3 days"
 * would rot the moment a reviewer opened the link a week later.
 */
export const NOW = new Date("2026-03-12T14:00:00.000Z");

export function daysFromNow(iso: string) {
  return Math.round((new Date(iso).getTime() - NOW.getTime()) / 86_400_000);
}

export function dueLabel(iso: string) {
  const d = daysFromNow(iso);
  if (d < 0) return { text: `${Math.abs(d)}d overdue`, tone: "stop" as const };
  if (d === 0) return { text: "Due today", tone: "stop" as const };
  if (d <= 3) return { text: `Due in ${d}d`, tone: "attn" as const };
  if (d <= 14) return { text: `Due in ${d}d`, tone: "ink" as const };
  return { text: fmtDate(iso), tone: "ink" as const };
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC",
  });
}

export function relTime(iso: string) {
  const mins = Math.round((NOW.getTime() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  const d = Math.round(mins / 1440);
  return d < 30 ? `${d}d ago` : fmtDate(iso);
}

export function money(n: number, cents = false) {
  return n.toLocaleString("en-US", {
    style: "currency", currency: "USD",
    minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0,
  });
}

/** Deterministic PRNG so 280 mock documents are identical on every render. */
export function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rnd: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rnd() * arr.length)];
}

export function initialsOf(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}
