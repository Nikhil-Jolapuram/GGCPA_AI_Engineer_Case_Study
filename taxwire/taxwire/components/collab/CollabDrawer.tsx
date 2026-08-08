"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useApp, usePersona } from "@/lib/store";
import { THREADS, threadById } from "@/lib/mock/collab";
import { Thread, ThreadedMessage, Visibility } from "@/lib/types";
import { cn, relTime } from "@/lib/utils";
import { Avatar, Btn } from "@/components/ui/primitives";
import { OwnerPill } from "@/components/ui/status";
import { ArrowUpRight, EyeOff, Lock, Send, Users, X } from "lucide-react";

export function CollabDrawer() {
  const open = useApp((s) => s.drawer.open);
  const threadId = useApp((s) => s.drawer.threadId);
  const anchorLabel = useApp((s) => s.drawer.anchorLabel);
  const close = useApp((s) => s.closeDrawer);
  const persona = usePersona();

  const thread = threadId ? threadById(threadId) : null;
  const related = anchorLabel && !thread ? THREADS.filter((t) => t.anchor.label === anchorLabel) : [];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[55] bg-ink/15"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }} onClick={close}
          />
          <motion.aside
            role="dialog" aria-label="Conversation"
            className="fixed right-0 top-0 z-[60] flex h-full w-[min(440px,94vw)] flex-col border-l border-rule bg-paper shadow-drawer"
            initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
          >
            <div className="flex items-start gap-2 border-b border-rule px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="eyebrow text-ink-4">Conversation about</div>
                {thread ? (
                  <>
                    <Link
                      href={thread.anchor.href} onClick={close}
                      className="mt-0.5 flex items-center gap-1 truncate text-xs font-semibold text-ink hover:text-ai-deep"
                    >
                      <span className="truncate">{thread.anchor.label}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                    </Link>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <VisibilityTag v={thread.visibility} />
                      <OwnerPill owner={thread.owner} audience={persona.role === "client" ? "client" : "firm"} />
                    </div>
                  </>
                ) : (
                  <div className="mt-0.5 truncate text-xs font-semibold text-ink">{anchorLabel ?? "This return"}</div>
                )}
              </div>
              <button onClick={close} className="rounded p-1 text-ink-3 hover:bg-board" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>

            {thread ? (
              <ThreadBody thread={thread} />
            ) : (
              <div className="scrollbar-thin flex-1 overflow-y-auto p-3">
                <p className="mb-2 text-xs text-ink-3">
                  {related.length ? "Existing threads on this item:" : "No conversation on this item yet. Start one below and it stays attached to it."}
                </p>
                {related.map((t) => <ThreadPreview key={t.id} thread={t} />)}
                <Composer anchor={anchorLabel ?? "this item"} />
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function ThreadBody({ thread }: { thread: Thread }) {
  const persona = usePersona();
  const isClient = persona.role === "client";
  const visible = thread.messages.filter((m) => !(isClient && m.visibility === "internal"));
  const hidden = thread.messages.length - visible.length;

  return (
    <>
      <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <h3 className="font-display text-sm font-semibold leading-snug tracking-tight text-ink">{thread.subject}</h3>
        {visible.map((m) => <Message key={m.id} m={m} />)}
        {hidden > 0 && (
          <div className="flex items-center gap-2 rounded-md border border-dashed border-rule-strong px-3 py-2 text-2xs text-ink-4">
            <EyeOff className="h-3 w-3" />
            {hidden} internal firm {hidden === 1 ? "note is" : "notes are"} hidden from the client on this thread.
          </div>
        )}
      </div>
      <Composer anchor={thread.anchor.label} />
    </>
  );
}

function Message({ m }: { m: ThreadedMessage }) {
  const internal = m.visibility === "internal";
  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2.5",
        internal ? "border-dashed border-attn-line bg-attn-soft/45" : "border-rule bg-white",
      )}
    >
      <div className="flex items-center gap-2">
        <Avatar initials={m.authorName.split(" ").map((x) => x[0]).join("")} size={20} tone={m.role === "client" ? "ai" : "ink"} />
        <span className="text-2xs font-semibold text-ink">{m.authorName}</span>
        <span className="text-[10px] text-ink-4">{relTime(m.sentAt)}</span>
        {internal && (
          <span className="eyebrow ml-auto inline-flex items-center gap-1 rounded bg-attn-soft px-1 text-attn ring-1 ring-attn-line">
            <Lock className="h-2.5 w-2.5" /> Internal
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs leading-5 text-ink-2">{m.body}</p>
    </div>
  );
}

function ThreadPreview({ thread }: { thread: Thread }) {
  const open = useApp((s) => s.openThread);
  return (
    <button
      onClick={() => open(thread.id)}
      className="mb-2 block w-full rounded-lg border border-rule bg-white p-3 text-left hover:border-rule-strong"
    >
      <div className="flex items-center gap-1.5">
        <VisibilityTag v={thread.visibility} />
        <span className="text-[10px] text-ink-4">{relTime(thread.updatedAt)}</span>
      </div>
      <div className="mt-1 text-xs font-medium text-ink">{thread.subject}</div>
    </button>
  );
}

export function VisibilityTag({ v }: { v: Visibility }) {
  return v === "internal" ? (
    <span className="eyebrow inline-flex items-center gap-1 rounded bg-attn-soft px-1.5 py-0.5 text-attn ring-1 ring-attn-line">
      <Lock className="h-2.5 w-2.5" /> Internal firm note
    </span>
  ) : (
    <span className="eyebrow inline-flex items-center gap-1 rounded bg-ok-soft px-1.5 py-0.5 text-ok ring-1 ring-ok-line">
      <Users className="h-2.5 w-2.5" /> Client can see this
    </span>
  );
}

/**
 * The internal/external switch is the highest-consequence control in the whole
 * product: pick wrong and a client reads a note about their own audit risk. So
 * it isn't a small toggle — it restyles the entire composer.
 */
function Composer({ anchor }: { anchor: string }) {
  const persona = usePersona();
  const isClient = persona.role === "client";
  const canInternal = persona.role !== "client" && persona.role !== "seasonal";
  const vis = useApp((s) => s.drawer.composeVisibility);
  const setVis = useApp((s) => s.setComposeVisibility);
  const toast = useApp((s) => s.toast);
  const [text, setText] = React.useState("");

  const mode: Visibility = isClient || !canInternal ? "shared" : vis;
  const internal = mode === "internal";

  return (
    <div className={cn("border-t px-3 py-3 transition-colors", internal ? "border-attn-line bg-attn-soft/40" : "border-rule bg-white")}>
      {canInternal && (
        <div className="mb-2 inline-flex rounded-md border border-rule bg-board p-0.5">
          {(["internal", "shared"] as Visibility[]).map((v) => (
            <button
              key={v} onClick={() => setVis(v)}
              className={cn(
                "rounded px-2 py-1 text-2xs font-medium transition-colors",
                mode === v
                  ? v === "internal" ? "bg-attn text-white" : "bg-ok text-white"
                  : "text-ink-3 hover:text-ink",
              )}
            >
              {v === "internal" ? "Internal firm note" : "Message to client"}
            </button>
          ))}
        </div>
      )}

      <textarea
        value={text} onChange={(e) => setText(e.target.value)} rows={2}
        placeholder={internal ? `Note for the firm about ${anchor}…` : `Message about ${anchor}…`}
        className={cn(
          "w-full resize-none rounded-md border bg-white px-2.5 py-2 text-xs text-ink outline-none placeholder:text-ink-4",
          internal ? "border-attn-line" : "border-rule",
        )}
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-[11px] leading-4 text-ink-3">
          {internal ? "Maya Okonjo will never see this." : "Maya Okonjo gets an email and a task."}
        </p>
        <Btn
          size="sm" variant={internal ? "default" : "primary"} disabled={!text.trim()}
          onClick={() => {
            toast(internal ? "Internal note added" : "Message sent to Maya Okonjo", internal ? "attn" : "ok");
            setText("");
          }}
        >
          <Send className="h-3 w-3" />
          {internal ? "Add note" : "Send"}
        </Btn>
      </div>
    </div>
  );
}
