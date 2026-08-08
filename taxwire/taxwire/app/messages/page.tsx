"use client";
import { Suspense } from "react";
import { MessageCenter } from "@/components/collab/MessageCenter";
export default function MessagesPage() {
  return <Suspense fallback={null}><MessageCenter /></Suspense>;
}
