"use client";

import { create } from "zustand";
import { FieldState, Persona, RoleId, Trailpoint } from "@/lib/types";
import { PERSONAS } from "@/lib/mock/data";

export type Scope = "firm" | "personal";

interface DrawerState {
  open: boolean;
  threadId: string | null;
  /** When opened from an object with no thread yet, we still know what it's about. */
  anchorLabel: string | null;
  composeVisibility: "internal" | "shared";
}

export interface FieldOverride {
  state?: FieldState;
  value?: string;
  decidedBy?: string;
  decidedAt?: number;
  note?: string;
  /** What the AI originally read, kept so a correction can always be traced back. */
  wasValue?: string;
}

interface AppState {
  personaId: string;
  scope: Scope;
  onboardingComplete: boolean;

  /** Challenge 04: where the user was before the current detour. */
  trail: Trailpoint[];
  returnTo: Trailpoint | null;

  drawer: DrawerState;

  hoveredFieldId: string | null;
  pinnedFieldId: string | null;

  fieldOverrides: Record<string, FieldOverride>;
  toasts: { id: number; text: string; tone: "ok" | "attn" | "ai"; undo?: () => void }[];

  setPersona: (id: string) => void;
  setScope: (s: Scope) => void;
  completeOnboarding: () => void;

  pushTrail: (p: Omit<Trailpoint, "at">) => void;
  setReturnTo: (p: Omit<Trailpoint, "at"> | null) => void;

  openThread: (threadId: string | null, anchorLabel?: string) => void;
  closeDrawer: () => void;
  setComposeVisibility: (v: "internal" | "shared") => void;

  hoverField: (id: string | null) => void;
  pinField: (id: string | null) => void;

  applyOverride: (fieldId: string, o: FieldOverride) => void;
  clearOverride: (fieldId: string) => void;

  toast: (text: string, tone?: "ok" | "attn" | "ai", undo?: () => void) => void;
  dismissToast: (id: number) => void;
}

let toastSeq = 0;

export const useApp = create<AppState>((set, get) => ({
  personaId: "u-prep",
  scope: "firm",
  onboardingComplete: false,

  trail: [],
  returnTo: null,

  drawer: { open: false, threadId: null, anchorLabel: null, composeVisibility: "internal" },

  hoveredFieldId: null,
  pinnedFieldId: null,

  fieldOverrides: {},
  toasts: [],

  setPersona: (id) => {
    const p = PERSONAS.find((x) => x.id === id);
    set({ personaId: id, scope: "firm" });
    if (p) get().toast(`Now viewing as ${p.name} · ${roleLabel(p.role)}`, "ai");
  },
  setScope: (s) => set({ scope: s }),
  completeOnboarding: () => set({ onboardingComplete: true }),

  pushTrail: (p) =>
    set((st) => {
      const last = st.trail[st.trail.length - 1];
      if (last && last.href === p.href) return st;
      return { trail: [...st.trail, { ...p, at: Date.now() }].slice(-12) };
    }),
  setReturnTo: (p) => set({ returnTo: p ? { ...p, at: Date.now() } : null }),

  openThread: (threadId, anchorLabel) =>
    set((st) => ({ drawer: { ...st.drawer, open: true, threadId, anchorLabel: anchorLabel ?? null } })),
  closeDrawer: () => set((st) => ({ drawer: { ...st.drawer, open: false } })),
  setComposeVisibility: (v) => set((st) => ({ drawer: { ...st.drawer, composeVisibility: v } })),

  hoverField: (id) => set({ hoveredFieldId: id }),
  pinField: (id) => set((st) => ({ pinnedFieldId: st.pinnedFieldId === id ? null : id })),

  applyOverride: (fieldId, o) =>
    set((st) => ({ fieldOverrides: { ...st.fieldOverrides, [fieldId]: { ...st.fieldOverrides[fieldId], ...o } } })),
  clearOverride: (fieldId) =>
    set((st) => {
      const next = { ...st.fieldOverrides };
      delete next[fieldId];
      return { fieldOverrides: next };
    }),

  toast: (text, tone = "ok", undo) => {
    const id = ++toastSeq;
    set((st) => ({ toasts: [...st.toasts, { id, text, tone, undo }] }));
    setTimeout(() => get().dismissToast(id), 5200);
  },
  dismissToast: (id) => set((st) => ({ toasts: st.toasts.filter((t) => t.id !== id) })),
}));

export function roleLabel(r: RoleId) {
  return { client: "Client", preparer: "Preparer", reviewer: "Reviewer", admin: "Administrator", seasonal: "Seasonal staff" }[r];
}

export function usePersona(): Persona {
  const id = useApp((s) => s.personaId);
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS[1];
}

export function useIsFirm() {
  const p = usePersona();
  const scope = useApp((s) => s.scope);
  return p.role !== "client" && scope === "firm";
}
