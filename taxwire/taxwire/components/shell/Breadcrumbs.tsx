"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { crumbsFor } from "@/lib/nav";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChevronRight, CornerUpLeft } from "lucide-react";
import { useEffect } from "react";

export function Breadcrumbs() {
  const pathname = usePathname();
  const sp = useSearchParams();
  const router = useRouter();
  const params = new URLSearchParams(sp.toString());
  const crumbs = crumbsFor(pathname, params);

  const pushTrail = useApp((s) => s.pushTrail);
  const returnTo = useApp((s) => s.returnTo);
  const setReturnTo = useApp((s) => s.setReturnTo);

  const href = pathname + (sp.toString() ? `?${sp}` : "");
  const label = crumbs[crumbs.length - 1]?.label ?? "Home";
  const context = crumbs.map((c) => c.label).join(" / ");

  useEffect(() => {
    pushTrail({ href, label, context });
  }, [href, label, context, pushTrail]);

  // Clear the detour marker once the user is back where they started.
  useEffect(() => {
    if (returnTo && returnTo.href === href) setReturnTo(null);
  }, [returnTo, href, setReturnTo]);

  return (
    <div className="flex min-w-0 items-center gap-2">
      {returnTo && (
        <button
          onClick={() => router.push(returnTo.href)}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-md border border-ai-line bg-ai-soft py-1 pl-1.5 pr-2 text-2xs font-medium text-ai-deep hover:bg-ai-soft/70"
        >
          <CornerUpLeft className="h-3 w-3" />
          <span className="max-w-[190px] truncate">Back to {returnTo.label}</span>
        </button>
      )}

      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center">
        <ol className="flex min-w-0 items-center gap-0.5">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-0.5">
                {i > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-ink-4" />}
                {c.href && !last ? (
                  <Link
                    href={c.href}
                    className="max-w-[190px] truncate rounded px-1 py-0.5 text-xs text-ink-3 hover:bg-board hover:text-ink"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "max-w-[300px] truncate px-1 py-0.5 text-xs",
                      last ? "font-semibold text-ink" : "text-ink-3",
                    )}
                    aria-current={last ? "page" : undefined}
                  >
                    {c.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
