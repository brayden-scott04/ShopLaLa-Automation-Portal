"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { ThreadItem } from "@/lib/actions/mail";

interface ThreadViewProps {
  items: ThreadItem[];
  anchorUid: number | null;
}

const AVATAR_COLORS = [
  "bg-rose-500",
  "bg-orange-500",
  "bg-amber-500",
  "bg-emerald-600",
  "bg-teal-600",
  "bg-sky-600",
  "bg-indigo-500",
  "bg-fuchsia-600",
];

function avatarColor(seed: string): string {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function Avatar({ name, seed, className }: { name: string; seed: string; className?: string }) {
  const initial = (name.trim()[0] ?? "?").toUpperCase();
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white",
        avatarColor(seed || name),
        className
      )}
    >
      {initial}
    </span>
  );
}

function formatThreadDate(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const time = date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  if (date.toDateString() === now.toDateString()) return time;
  const sameYear = date.getFullYear() === now.getFullYear();
  return `${date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  })}, ${time}`;
}

/** Splits off the quoted history ("On … wrote:" / "> …") so it can be folded like Gmail's "•••". */
function splitQuoted(text: string): { body: string; quoted: string | null } {
  const lines = text.split("\n");
  const idx = lines.findIndex(
    (line, i) =>
      /^On .+wrote:\s*$/.test(line.trim()) ||
      /^-{5,} ?Forwarded message ?-{5,}/.test(line.trim()) ||
      (line.startsWith(">") && lines.slice(i).every((l) => l.startsWith(">") || l.trim() === ""))
  );
  if (idx <= 0) return { body: text, quoted: null };
  return { body: lines.slice(0, idx).join("\n").trimEnd(), quoted: lines.slice(idx).join("\n") };
}

function recipientsLine(item: ThreadItem): string {
  const names = [...item.to, ...item.cc].map((a) => a.name || a.address).filter(Boolean);
  return names.length ? `to ${names.join(", ")}` : "";
}

function MessageBody({ text }: { text: string }) {
  const [showQuoted, setShowQuoted] = useState(false);
  const { body, quoted } = splitQuoted(text);
  return (
    <div className="text-sm whitespace-pre-wrap text-foreground [overflow-wrap:anywhere]">
      {body || "(no content)"}
      {quoted && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setShowQuoted((s) => !s)}
            title={showQuoted ? "Hide quoted text" : "Show trimmed content"}
            aria-label={showQuoted ? "Hide quoted text" : "Show trimmed content"}
            className="rounded-full bg-muted px-2 text-xs leading-4 font-bold tracking-widest text-muted-foreground hover:bg-muted-foreground/20"
          >
            •••
          </button>
          {showQuoted && <div className="mt-2 text-muted-foreground">{quoted}</div>}
        </div>
      )}
    </div>
  );
}

export function ThreadView({ items, anchorUid }: ThreadViewProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const keyOf = (item: ThreadItem) => `${item.folder}:${item.uid}`;
  const last = items[items.length - 1];
  // Like Gmail: the latest message and the one that was clicked are open, the rest fold to one line.
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(items.filter((i) => i.isAnchor || i === last).map(keyOf))
  );
  const [seenKeys, setSeenKeys] = useState(() => new Set(items.map(keyOf)));

  // When the thread grows (e.g. the full conversation replaces the single email,
  // or a just-sent reply appears), open the new latest message and the anchor.
  const currentKeys = items.map(keyOf).join("|");
  const [prevKeys, setPrevKeys] = useState(currentKeys);
  if (prevKeys !== currentKeys) {
    setPrevKeys(currentKeys);
    const next = new Set(expanded);
    for (const item of items) {
      if (!seenKeys.has(keyOf(item)) && (item.isAnchor || item === last)) next.add(keyOf(item));
    }
    if (last) next.add(keyOf(last));
    setExpanded(next);
    setSeenKeys(new Set(items.map(keyOf)));
  }

  useEffect(() => {
    anchorRef.current?.scrollIntoView({ block: "nearest" });
  }, [anchorUid]);

  function toggle(key: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <div className="flex min-w-0 flex-col divide-y divide-border border-y border-border">
      {items.map((item) => {
        const key = keyOf(item);
        const open = expanded.has(key);
        const name = item.outgoing ? "me" : item.from || item.fromAddress || "Unknown";
        const seed = item.outgoing ? "me" : item.fromAddress || item.from;
        return (
          <div key={key} ref={item.isAnchor ? anchorRef : undefined} className="min-w-0">
            <button
              type="button"
              onClick={() => toggle(key)}
              className={cn(
                "flex w-full min-w-0 items-start gap-3 px-1 py-3 text-left",
                !open && "hover:bg-muted/40"
              )}
            >
              <Avatar name={name} seed={seed} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex min-w-0 items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-sm">
                    <span className="font-semibold text-foreground">{name}</span>
                    {open && !item.outgoing && item.fromAddress && (
                      <span className="ml-1 text-xs text-muted-foreground">&lt;{item.fromAddress}&gt;</span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatThreadDate(item.date)}</span>
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {open ? recipientsLine(item) : item.text.replace(/\s+/g, " ").slice(0, 200) || "(no content)"}
                </span>
              </span>
            </button>
            {open && (
              <div className="pb-5 pl-[3.25rem] pr-1">
                <MessageBody text={item.text} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
