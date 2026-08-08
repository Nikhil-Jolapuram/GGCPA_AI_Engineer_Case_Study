"use client";
import { useParams } from "next/navigation";
import { DocumentLibrary } from "@/components/documents/DocumentLibrary";

export default function DocumentsPage() {
  const { returnId } = useParams<{ returnId: string }>();
  return <DocumentLibrary returnId={returnId} />;
}
