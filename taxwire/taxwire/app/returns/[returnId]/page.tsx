"use client";
import { useParams } from "next/navigation";
import { ReturnOverview } from "@/components/returns/ReturnOverview";

export default function ReturnPage() {
  const { returnId } = useParams<{ returnId: string }>();
  return <ReturnOverview returnId={returnId} />;
}
