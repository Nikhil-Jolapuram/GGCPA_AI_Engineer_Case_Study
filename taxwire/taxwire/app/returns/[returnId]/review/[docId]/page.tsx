"use client";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import { ReviewWorkspace } from "@/components/review/ReviewWorkspace";

export default function ReviewPage() {
  const { returnId, docId } = useParams<{ returnId: string; docId: string }>();
  return (
    <Suspense fallback={null}>
      <ReviewWorkspace returnId={returnId} docId={docId} />
    </Suspense>
  );
}
