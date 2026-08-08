"use client";
import { Suspense } from "react";
import { CpaDashboard } from "@/components/dashboard/CpaDashboard";
import { ClientHome } from "@/components/dashboard/ClientHome";
import { usePersona } from "@/lib/store";

export default function DashboardPage() {
  const persona = usePersona();
  return (
    <Suspense fallback={null}>
      {persona.role === "client" ? <ClientHome /> : <CpaDashboard />}
    </Suspense>
  );
}
