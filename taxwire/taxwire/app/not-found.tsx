import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-10 text-center">
      <h1 className="font-display text-lg font-semibold text-ink">That page doesn&apos;t exist</h1>
      <p className="max-w-sm text-xs text-ink-3">
        The link may point at a return that isn&apos;t in this prototype&apos;s fixture data.
      </p>
      <Link href="/dashboard" className="rounded-md bg-ink px-3 py-1.5 text-xs text-white">Back to Today</Link>
    </div>
  );
}
