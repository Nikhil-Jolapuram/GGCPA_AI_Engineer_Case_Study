"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { panelFor } from "@/lib/nav";
import { usePersona, useApp, roleLabel } from "@/lib/store";
import { RETURNS, returnById, HERO_RETURN_ID } from "@/lib/mock/data";
import { cn, dueLabel } from "@/lib/utils";
import { Icon } from "./icons";
import { StatusBadge } from "@/components/ui/status";
import { ShieldCheck } from "lucide-react";

export function ContextPanel() {
  const persona = usePersona();
  const pathname = usePathname();
  const params = useSearchParams();
  const scope = useApp((s) => s.scope);
  const panel = panelFor(persona.role);

  // Inside a return, the panel stops being a menu and becomes that return's
  // table of contents. Same geometry, different job.
  const returnId = pathname.startsWith("/returns/") ? pathname.split("/")[2] : null;
  const ret = returnId ? returnById(returnId) : null;

  return (
    <aside
      aria-label="Section"
      className="hidden w-[236px] shrink-0 flex-col border-r border-rule bg-paper lg:flex"
    >
      <div className="border-b border-rule px-4 py-3">
        <div className="eyebrow text-ink-4">{scope === "personal" ? "Personal" : roleLabel(persona.role)}</div>
        <div className="mt-0.5 truncate font-display text-sm font-semibold tracking-tight text-ink">
          {ret ? ret.clientName : panel.heading}
        </div>
        {ret ? (
          <div className="mt-2">
            <StatusBadge stage={ret.stage} audience={persona.role === "client" ? "client" : "firm"} size="sm" />
          </div>
        ) : (
          <div className="mt-0.5 text-2xs text-ink-3">{persona.scopeLabel}</div>
        )}
      </div>

      <div className="scrollbar-thin flex-1 overflow-y-auto px-2 py-3">
        {ret ? (
          <ReturnToc returnId={ret.id} pathname={pathname} params={params} />
        ) : (
          panel.groups.map((g) => (
            <div key={g.title} className="mb-4">
              <div className="eyebrow px-2 pb-1 text-ink-4">{g.title}</div>
              {g.items.map((it) => {
                const active = pathname + (params.toString() ? `?${params}` : "") === it.href;
                return (
                  <Link
                    key={it.key}
                    href={it.href}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
                      active ? "bg-board font-medium text-ink" : "text-ink-2 hover:bg-board/70",
                    )}
                  >
                    <Icon name={it.icon} className="h-3.5 w-3.5 text-ink-4" />
                    {it.label}
                  </Link>
                );
              })}
            </div>
          ))
        )}

        {persona.role !== "client" && !ret && (
          <div className="mt-2">
            <div className="eyebrow px-2 pb-1 text-ink-4">Pinned</div>
            {RETURNS.slice(0, 4).map((r) => (
              <Link
                key={r.id}
                href={`/returns/${r.id}`}
                className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs text-ink-2 hover:bg-board/70"
              >
                <span className="truncate">{r.clientName}</span>
                <span className={cn("shrink-0 font-mono text-[10px]", dueLabel(r.dueDate).tone === "stop" ? "text-stop" : "text-ink-4")}>
                  {dueLabel(r.dueDate).text.replace("Due in ", "")}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <PermissionFooter />
    </aside>
  );
}

function ReturnToc({ returnId, pathname, params }: { returnId: string; pathname: string; params: URLSearchParams }) {
  const persona = usePersona();
  const isClient = persona.role === "client";
  const items = isClient
    ? [
        { label: "Status", href: `/returns/${returnId}`, icon: "activity" },
        { label: "Documents", href: `/returns/${returnId}/documents`, icon: "file" },
        { label: "Questions for you", href: "/tasks", icon: "help" },
      ]
    : [
        { label: "Overview", href: `/returns/${returnId}`, icon: "activity" },
        { label: "Documents", href: `/returns/${returnId}/documents`, icon: "file" },
        { label: "Review the return", href: `/returns/${returnId}/review/doc-pl`, icon: "sparkles" },
        { label: "Open items", href: "/tasks", icon: "check" },
      ];
  void params;
  return (
    <div className="mb-4">
      <div className="eyebrow px-2 pb-1 text-ink-4">2025 return</div>
      {items.map((it) => {
        const active = pathname === it.href || (it.href.includes("/review/") && pathname.includes("/review/"));
        return (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors",
              active ? "bg-board font-medium text-ink" : "text-ink-2 hover:bg-board/70",
            )}
          >
            <Icon name={it.icon} className="h-3.5 w-3.5 text-ink-4" />
            {it.label}
          </Link>
        );
      })}
      {returnId === HERO_RETURN_ID && !isClient && (
        <div className="mt-3 rounded-md border border-attn-line bg-attn-soft px-2.5 py-2">
          <div className="eyebrow text-attn">Blocking</div>
          <p className="mt-0.5 text-2xs leading-4 text-ink-2">EIN conflict must clear before this can be e-filed.</p>
        </div>
      )}
    </div>
  );
}

/** Challenge 05 — permissions are stated, not discovered by clicking something disabled. */
function PermissionFooter() {
  const persona = usePersona();
  const copy: Record<string, string> = {
    client: "You can see everything on your own return except internal firm notes.",
    preparer: "You can edit returns assigned to you. Reviewer sign-off is required to file.",
    reviewer: "You can edit and sign off any return in the firm.",
    admin: "You can see every return but cannot sign off on one.",
    seasonal: "You can key values. You cannot mark anything verified or message clients.",
  };
  return (
    <div className="border-t border-rule px-3 py-2.5">
      <div className="flex gap-2">
        <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0 text-ink-4" />
        <p className="text-[11px] leading-4 text-ink-3">{copy[persona.role]}</p>
      </div>
    </div>
  );
}
