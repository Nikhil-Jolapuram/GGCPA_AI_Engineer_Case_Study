import { RoleId } from "@/lib/types";
import { docById, returnById, RETURNS, HERO_RETURN_ID, fieldById } from "@/lib/mock/data";

export interface Crumb { label: string; href?: string; kind?: "root" | "object" | "leaf" }

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: string;
  badge?: (ctx: { flags: number; unread: number; tasks: number }) => number | undefined;
}

/**
 * Challenge 05. The rail is the same shape for every role — four destinations,
 * same order, same icons — so the product never feels like six products. What
 * changes is what each destination *means*, and that lives in the panel next
 * to it. Admins get one extra rail item because firm-wide administration has
 * no equivalent in any other role.
 */
export function railFor(role: RoleId): NavItem[] {
  const home: NavItem =
    role === "client"
      ? { key: "home", label: "Home", href: "/start", icon: "home" }
      : { key: "home", label: "Today", href: "/dashboard", icon: "home" };

  const work: NavItem =
    role === "client"
      ? { key: "work", label: "My return", href: `/returns/ret-okonjo`, icon: "folder" }
      : { key: "work", label: "Returns", href: "/returns", icon: "folder" };

  const items: NavItem[] = [
    home,
    work,
    { key: "messages", label: "Messages", href: "/messages", icon: "messages", badge: (c) => c.unread || undefined },
    { key: "tasks", label: role === "client" ? "To do" : "Queue", href: "/tasks", icon: "check", badge: (c) => c.tasks || undefined },
  ];

  if (role === "admin") items.push({ key: "firm", label: "Firm", href: "/dashboard?view=firm", icon: "building" });
  return items;
}

/** The contextual panel. Different contents per role, identical geometry. */
export function panelFor(role: RoleId): { heading: string; groups: { title: string; items: NavItem[] }[] } {
  if (role === "client") {
    return {
      heading: "Your 2025 taxes",
      groups: [
        { title: "Get it done", items: [
          { key: "c1", label: "What's next", href: "/start", icon: "target" },
          { key: "c2", label: "Documents", href: "/returns/ret-okonjo/documents", icon: "file" },
          { key: "c3", label: "Questions for you", href: "/tasks", icon: "help" },
        ]},
        { title: "Reference", items: [
          { key: "c4", label: "Return status", href: "/returns/ret-okonjo", icon: "activity" },
          { key: "c5", label: "Messages", href: "/messages", icon: "messages" },
        ]},
      ],
    };
  }
  if (role === "admin") {
    return {
      heading: "Kestrel & Voss CPAs",
      groups: [
        { title: "Firm", items: [
          { key: "a1", label: "All returns", href: "/returns", icon: "folder" },
          { key: "a2", label: "Capacity & load", href: "/dashboard?view=firm", icon: "activity" },
          { key: "a3", label: "Blocked work", href: "/dashboard?filter=blocked", icon: "alert" },
        ]},
        { title: "Oversight", items: [
          { key: "a4", label: "AI decisions log", href: "/tasks?view=ai", icon: "sparkles" },
          { key: "a5", label: "Client messages", href: "/messages", icon: "messages" },
        ]},
      ],
    };
  }
  if (role === "seasonal") {
    return {
      heading: "Data entry queue",
      groups: [
        { title: "Assigned to you", items: [
          { key: "s1", label: "Documents to key", href: "/dashboard", icon: "file" },
          { key: "s2", label: "Low-confidence extractions", href: "/dashboard?filter=lowconf", icon: "sparkles" },
        ]},
      ],
    };
  }
  const label = role === "reviewer" ? "Review queue" : "My book of work";
  return {
    heading: label,
    groups: [
      { title: "Work", items: [
        { key: "p1", label: role === "reviewer" ? "Waiting on me" : "Needs my action", href: "/dashboard", icon: "target" },
        { key: "p2", label: "Blocked", href: "/dashboard?filter=blocked", icon: "alert" },
        { key: "p3", label: "AI flags", href: "/dashboard?filter=flags", icon: "sparkles" },
      ]},
      { title: "Clients", items: [
        { key: "p4", label: "All returns", href: "/returns", icon: "folder" },
        { key: "p5", label: "Recently touched", href: `/returns/${HERO_RETURN_ID}`, icon: "clock" },
      ]},
    ],
  };
}

/**
 * Challenge 04. Breadcrumbs are derived from the URL, not from history, so a
 * pasted deep link orients you exactly as well as clicking your way in does.
 */
export function crumbsFor(pathname: string, params: URLSearchParams): Crumb[] {
  const seg = pathname.split("/").filter(Boolean);
  const out: Crumb[] = [];

  if (seg[0] === "start") return [{ label: "Home", href: "/start", kind: "root" }];
  if (seg[0] === "dashboard") return [{ label: "Today", href: "/dashboard", kind: "root" }];
  if (seg[0] === "messages") {
    out.push({ label: "Messages", href: "/messages", kind: "root" });
    const t = params.get("thread");
    if (t) out.push({ label: "Thread", kind: "leaf" });
    return out;
  }
  if (seg[0] === "tasks") return [{ label: "Queue", href: "/tasks", kind: "root" }];

  if (seg[0] === "returns") {
    out.push({ label: "Returns", href: "/returns", kind: "root" });
    const r = seg[1] ? returnById(seg[1]) : undefined;
    if (r) {
      out.push({ label: `${r.taxYear} · ${r.clientName}`, href: `/returns/${r.id}`, kind: "object" });
      if (seg[2] === "documents") out.push({ label: "Documents", kind: "leaf" });
      if (seg[2] === "review") {
        const d = seg[3] ? docById(seg[3]) : undefined;
        out.push({ label: "Review", href: `/returns/${r.id}/review/doc-pl` });
        if (d) out.push({ label: d.kind, href: `/returns/${r.id}/review/${d.id}`, kind: "object" });
        const f = params.get("field");
        const fl = f ? fieldById(f) : undefined;
        if (fl) out.push({ label: `${fl.line} · ${fl.label}`, kind: "leaf" });
      }
    }
    return out;
  }
  return [{ label: "Home", href: "/dashboard", kind: "root" }];
}

export function labelForPath(pathname: string, params: URLSearchParams) {
  const c = crumbsFor(pathname, params);
  return c[c.length - 1]?.label ?? "Home";
}

export const ALL_RETURN_IDS = RETURNS.map((r) => r.id);
