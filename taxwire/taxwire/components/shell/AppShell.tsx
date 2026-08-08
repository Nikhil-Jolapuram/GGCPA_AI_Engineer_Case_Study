"use client";

import * as React from "react";
import { GlobalRail } from "./GlobalRail";
import { ContextPanel } from "./ContextPanel";
import { TopBar, Toasts } from "./TopBar";
import { CollabDrawer } from "@/components/collab/CollabDrawer";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-board">
      <GlobalRail />
      <React.Suspense fallback={<div className="hidden w-[236px] shrink-0 border-r border-rule bg-paper lg:block" />}>
        <ContextPanel />
      </React.Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
      <CollabDrawer />
      <Toasts />
    </div>
  );
}
