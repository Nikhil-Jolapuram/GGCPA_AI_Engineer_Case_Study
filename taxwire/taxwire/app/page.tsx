"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePersona } from "@/lib/store";
import { Skeleton } from "@/components/ui/primitives";

export default function Root() {
  const persona = usePersona();
  const router = useRouter();
  useEffect(() => {
    router.replace(persona.role === "client" ? "/start" : "/dashboard");
  }, [persona.role, router]);
  return (
    <div className="space-y-3 p-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
