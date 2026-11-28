"use client";

import { useEffect, useImperativeHandle, useRef, useState, useTransition, type Ref } from "react";
import { ChevronDown, Forward, Reply, ReplyAll, Trash2, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MailComposeMode, MailDetail, SendMailInput } from "@/lib/actions/mail";
import { RichTextEditor, type RichTextEditorHandle } from "./rich-text-editor";

type SendResult = {
  data: { ok: true; savedToSent: boolean } | null;
  error: string | null;
  warning: string | null;
};

/** What's been typed for one thread, kept by the page so switching emails doesn't lose it. */
export interface ReplyDraft {
  mode: MailComposeMode;
  html: string;
  text: string;
  to: string;
  cc: string;
}

export interface InlineReplyHandle {
  /** Switches mode (from the header's Reply / Reply all / Forward buttons) and focuses the box. */
  start: (mode: MailComposeMode) => void;
}

const MODES: { value: MailComposeMode; label: string; icon: typeof Reply }[] = [
  { value: "reply", label: "Reply", icon: Reply },
  { value: "replyAll", label: "Reply all", icon: ReplyAll },
  { value: "forward", label: "Forward", icon: Forward },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function splitAddresses(raw: string): string[] {
  return raw
    .split(/[,;]/)
    .map((a) => a.trim())
    .filter(Boolean);
}

interface InlineReplyProps {
  ref?: Ref<InlineReplyHandle>;
  send: (input: SendMailInput) => Promise<SendResult>;
  detail: MailDetail;
  /** The mailbox's own address, left out of Reply all's recipients. */
  ownAddress: string;
  initialDraft?: ReplyDraft;
  onDraftChange: (draft: ReplyDraft | null) => void;
  onSent: (result: { savedToSent: boolean; warning: string | null }) => void;
}

export function InlineReply({
  ref,
  send,
  detail,
  ownAddress,
  initialDraft,
  onDraftChange,
  onSent,
}: InlineReplyProps) {
  const editorRef = useRef<RichTextEditorHandle | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<MailComposeMode>(initialDraft?.mode ?? "reply");
  const [text, setText] = useState(initialDraft?.text ?? "");
  const [html, setHtml] = useState(initialDraft?.html ?? "");
  const [to, setTo] = useState(initialDraft?.to ?? "");
  const [cc, setCc] = useState(initialDraft?.cc ?? "");
  const [showToolbar, setShowToolbar] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  // Synchronous double-send guard; isPending lags a render.
  const isSendingRef = useRef(false);
  const toInputRef = useRef<HTMLInputElement | null>(null);

  function startMode(next: MailComposeMode) {
    setMode(next);
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    // Forward needs a recipient first; replies go straight to the message.
    setTimeout(() => (next === "forward" ? toInputRef.current?.focus() : editorRef.current?.focus()), 0);
  }

  useImperativeHandle(ref, () => ({ start: startMode }), []);

  const isForward = mode === "forward";
  const own = ownAddress.toLowerCase();
  const replyTo = detail.replyAddress ? [detail.replyAddress] : [];
  const replyAllTo = [detail.replyAddress, ...detail.to.map((a) => a.address)].filter(
    (a, i, arr) => a && a.toLowerCase() !== own && arr.findIndex((b) => b.toLowerCase() === a.toLowerCase()) === i
  );
  const replyAllCc = detail.cc.map((a) => a.address).filter((a) => a && a.toLowerCase() !== own);
  const toAddresses = isForward ? splitAddresses(to) : [];
  const ccAddresses = isForward ? splitAddresses(cc) : [];
  const invalidRecipient = isForward
    ? [...toAddresses, ...ccAddresses].find((a) => !EMAIL_RE.test(a))
    : undefined;
  const hasBody = text.trim().length > 0;
  const canSend =
    hasBody &&
    !isPending &&
    (isForward ? toAddresses.length > 0 && !invalidRecipient : !!detail.replyAddress);
  const dirty = hasBody || to.trim() !== "" || cc.trim() !== "";

  // Report the draft upward whenever it changes.
  useEffect(() => {
    onDraftChange(dirty || mode !== "reply" ? { mode, html, text, to, cc } : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, html, text, to, cc]);

  const recipientSummary =
    mode === "reply"
      ? replyTo.join(", ")
      : mode === "replyAll"
        ? [...replyAllTo, ...replyAllCc].join(", ")
        : "";

  function discard() {
    editorRef.current?.clear();
    setHtml("");
    setText("");
    setTo("");
    setCc("");
    setMode("reply");
    setError(null);
    setShowToolbar(false);
  }

  function handleSend() {
    if (!canSend || isSendingRef.current) return;
    isSendingRef.current = true;
    setError(null);
    const bodyText = editorRef.current?.getText() ?? text;
    const bodyHtml = editorRef.current?.getHtml() ?? html;
    startTransition(async () => {
      try {
        const { data, error, warning } = await send({
          uid: detail.uid,
          mode,
          body: bodyText,
          html: bodyHtml || undefined,
          to: isForward ? toAddresses : undefined,
          cc: isForward && ccAddresses.length ? ccAddresses : undefined,
        });
        if (error || !data) {
          setError(error ?? "Failed to send message");
          return;
        }
        discard();
        onDraftChange(null);
        onSent({ savedToSent: data.savedToSent, warning });
      } finally {
        isSendingRef.current = false;
      }
    });
  }

  const ModeIcon = MODES.find((m) => m.value === mode)!.icon;
  const expanded = focused || dirty || isForward || showToolbar;

  return (
    <div
      ref={containerRef}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      className={cn(
        "rounded-2xl border bg-background transition-shadow",
        expanded ? "border-border shadow-md" : "border-border shadow-sm"
      )}
    >
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2 text-sm">
        <div className="relative">
          <button
            type="button"
            onClick={() => setModeMenuOpen((o) => !o)}
            onBlur={() => setTimeout(() => setModeMenuOpen(false), 150)}
            className="flex items-center gap-0.5 rounded px-1 py-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Type of response"
            aria-label="Type of response"
          >
            <ModeIcon className="size-4" />
            <ChevronDown className="size-3" />
          </button>
          {modeMenuOpen && (
            <div className="absolute top-full left-0 z-20 mt-1 w-40 rounded-md border border-border bg-popover py-1 shadow-md">
              {MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setModeMenuOpen(false);
                    startMode(m.value);
                  }}
                  disabled={m.value !== "forward" && !detail.replyAddress}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-muted disabled:opacity-50",
                    m.value === mode && "font-medium text-foreground"
                  )}
                >
                  <m.icon className="size-4" />
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {isForward ? (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="text-muted-foreground">To</span>
            <input
              ref={toInputRef}
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Recipients, separated by commas"
              className="min-w-0 flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted-foreground/70"
            />
          </div>
        ) : (
          <span className="min-w-0 flex-1 truncate text-muted-foreground" title={recipientSummary}>
            {recipientSummary || "No recipient"}
          </span>
        )}
      </div>
      {isForward && (
        <div className="flex items-center gap-2 border-b border-border/60 px-4 py-2 text-sm">
          <span className="w-4" />
          <span className="text-muted-foreground">Cc</span>
          <input
            value={cc}
            onChange={(e) => setCc(e.target.value)}
            placeholder="Optional"
            className="min-w-0 flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted-foreground/70"
          />
        </div>
      )}

      <div className="px-4 pt-3 pb-3">
        <RichTextEditor
          ref={editorRef}
          initialHtml={initialDraft?.html}
          placeholder={
            isForward
              ? "Add a message to forward…"
              : `Reply to ${detail.from || detail.fromAddress || "sender"}…`
          }
          showToolbar={showToolbar}
          disabled={isPending}
          onChange={(nextHtml, nextText) => {
            setHtml(nextHtml);
            setText(nextText);
          }}
          onSubmit={handleSend}
        />

        {invalidRecipient && (
          <p className="mt-2 text-xs text-destructive">
            &quot;{invalidRecipient}&quot; doesn&apos;t look like a valid email address.
          </p>
        )}
        {error && (
          <div className="mt-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mt-3 flex items-center gap-2">
          <Button
            onClick={handleSend}
            disabled={!canSend}
            className="rounded-full px-6"
            title="Send (Ctrl+Enter)"
          >
            {isPending ? "Sending…" : "Send"}
          </Button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setShowToolbar((s) => !s)}
            title={showToolbar ? "Hide formatting options" : "Formatting options"}
            aria-label="Formatting options"
            aria-pressed={showToolbar}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground",
              showToolbar && "bg-muted text-foreground"
            )}
          >
            <Type className="size-4 underline" />
          </button>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            The original message is quoted below your reply.
          </span>
          {dirty && (
            <button
              type="button"
              onClick={discard}
              disabled={isPending}
              title="Discard draft"
              aria-label="Discard draft"
              className="ml-auto inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
