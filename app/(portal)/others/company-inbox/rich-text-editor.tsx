"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  ChevronDown,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A small Gmail-style rich-text editor: a contentEditable area plus a
 * formatting bar driven by document.execCommand. execCommand is deprecated
 * but still the only browser-native way to do this without a dependency, and
 * every current browser supports it. The HTML it produces is sanitized on the
 * server before anything is sent (lib/mail-html.ts).
 */

export interface RichTextEditorHandle {
  focus: () => void;
  clear: () => void;
  getHtml: () => string;
  getText: () => string;
}

interface RichTextEditorProps {
  ref?: Ref<RichTextEditorHandle>;
  initialHtml?: string;
  placeholder?: string;
  showToolbar: boolean;
  disabled?: boolean;
  onChange?: (html: string, text: string) => void;
  onSubmit?: () => void;
  className?: string;
}

const FONTS = [
  { label: "Sans Serif", value: "Arial, Helvetica, sans-serif" },
  { label: "Serif", value: "'Times New Roman', Times, serif" },
  { label: "Fixed width", value: "'Courier New', Courier, monospace" },
  { label: "Wide", value: "'Arial Black', sans-serif" },
  { label: "Narrow", value: "'Arial Narrow', sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
];

const SIZES = [
  { label: "Small", value: "1" },
  { label: "Normal", value: "3" },
  { label: "Large", value: "5" },
  { label: "Huge", value: "7" },
];

const COLORS = [
  "#000000", "#444444", "#666666", "#999999", "#cccccc", "#eeeeee", "#f3f3f3", "#ffffff",
  "#ff0000", "#ff9900", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#9900ff", "#ff00ff",
  "#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#cfe2f3", "#d9d2e9", "#ead1dc",
  "#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6fa8dc", "#8e7cc3", "#c27ba0",
  "#cc0000", "#e69138", "#f1c232", "#6aa84f", "#45818e", "#3d85c6", "#674ea7", "#a64d79",
  "#990000", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#0b5394", "#351c75", "#741b47",
];

const STATE_COMMANDS = [
  "bold",
  "italic",
  "underline",
  "strikeThrough",
  "insertOrderedList",
  "insertUnorderedList",
  "justifyLeft",
  "justifyCenter",
  "justifyRight",
] as const;

type Menu = "font" | "size" | "color" | "link" | null;

function isEmptyHtml(el: HTMLElement): boolean {
  return (el.textContent ?? "").trim() === "" && !el.querySelector("img, li");
}

// Toolbar buttons keep the editor's selection by not taking focus.
const keep = (e: React.MouseEvent) => e.preventDefault();

function ToolButton({
  title,
  onClick,
  pressed,
  disabled,
  children,
}: {
  title: string;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={pressed}
      disabled={disabled}
      onMouseDown={keep}
      onClick={onClick}
      className={cn(
        "inline-flex h-7 min-w-7 items-center justify-center gap-0.5 rounded px-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50",
        pressed && "bg-muted text-foreground"
      )}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  ref,
  initialHtml = "",
  placeholder,
  showToolbar,
  disabled,
  onChange,
  onSubmit,
  className,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRange = useRef<Range | null>(null);
  const [isEmpty, setIsEmpty] = useState(!initialHtml);
  const [active, setActive] = useState<Set<string>>(new Set());
  const [menu, setMenu] = useState<Menu>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");

  // Seed the content once; after that the DOM owns it (re-setting innerHTML on
  // every render would reset the caret).
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialHtml;
      setIsEmpty(isEmptyHtml(editorRef.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const empty = isEmptyHtml(el);
    setIsEmpty(empty);
    onChange?.(empty ? "" : el.innerHTML, empty ? "" : el.innerText);
  }, [onChange]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();
        // Put the caret at the end, like clicking into Gmail's reply box.
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      },
      clear: () => {
        if (editorRef.current) editorRef.current.innerHTML = "";
        setIsEmpty(true);
      },
      getHtml: () => (editorRef.current && !isEmptyHtml(editorRef.current) ? editorRef.current.innerHTML : ""),
      getText: () => (editorRef.current && !isEmptyHtml(editorRef.current) ? editorRef.current.innerText : ""),
    }),
    []
  );

  // Keep the toolbar's pressed states in sync with the caret.
  useEffect(() => {
    function update() {
      const el = editorRef.current;
      const sel = window.getSelection();
      if (!el || !sel || !sel.anchorNode || !el.contains(sel.anchorNode)) return;
      savedRange.current = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      const next = new Set<string>();
      for (const cmd of STATE_COMMANDS) {
        try {
          if (document.queryCommandState(cmd)) next.add(cmd);
        } catch {
          // Unsupported command in this browser — leave it unpressed.
        }
      }
      setActive(next);
    }
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  // Close an open menu on an outside click.
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!menu) return;
    function onDown(e: MouseEvent) {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) setMenu(null);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menu]);

  function restoreSelection() {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (savedRange.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  }

  function exec(command: string, value?: string) {
    if (disabled) return;
    restoreSelection();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command, false, value);
    setMenu(null);
    emitChange();
  }

  function openLinkMenu() {
    const sel = window.getSelection();
    setLinkText(sel && editorRef.current?.contains(sel.anchorNode) ? sel.toString() : "");
    setLinkUrl("");
    setMenu(menu === "link" ? null : "link");
  }

  function insertLink() {
    let url = linkUrl.trim();
    if (!url) return;
    if (!/^(https?:|mailto:)/i.test(url)) url = url.includes("@") && !url.includes("/") ? `mailto:${url}` : `https://${url}`;
    restoreSelection();
    const sel = window.getSelection();
    if (sel && sel.toString().length > 0) {
      document.execCommand("createLink", false, url);
    } else {
      const a = document.createElement("a");
      a.href = url;
      a.textContent = linkText.trim() || url;
      document.execCommand("insertHTML", false, a.outerHTML);
    }
    setMenu(null);
    emitChange();
  }

  const divider = <span className="mx-1 h-5 w-px shrink-0 bg-border" />;

  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div className="relative min-h-[120px]">
        {isEmpty && placeholder && (
          <span className="pointer-events-none absolute top-0 left-0 text-sm text-muted-foreground">
            {placeholder}
          </span>
        )}
        <div
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          aria-label={placeholder}
          contentEditable={!disabled}
          suppressContentEditableWarning
          onInput={emitChange}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              onSubmit?.();
              return;
            }
            if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
              const k = e.key.toLowerCase();
              if (k === "k") {
                e.preventDefault();
                openLinkMenu();
              }
            }
          }}
          className="min-h-[120px] max-h-[50vh] overflow-y-auto text-sm text-foreground outline-none [overflow-wrap:anywhere] [&_a]:text-primary [&_a]:underline [&_blockquote]:ml-2 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
        />
      </div>

      {showToolbar && (
        <div
          ref={toolbarRef}
          className="relative mt-3 flex flex-wrap items-center gap-0.5 rounded-md border border-border bg-muted/40 px-1 py-0.5"
        >
          <ToolButton disabled={disabled} title="Undo (Ctrl+Z)" onClick={() => exec("undo")}>
            <Undo2 className="size-4" />
          </ToolButton>
          <ToolButton disabled={disabled} title="Redo (Ctrl+Y)" onClick={() => exec("redo")}>
            <Redo2 className="size-4" />
          </ToolButton>
          {divider}
          <div className="relative">
            <ToolButton disabled={disabled} title="Font" onClick={() => setMenu(menu === "font" ? null : "font")}>
              <span className="px-1 text-xs">Sans Serif</span>
              <ChevronDown className="size-3" />
            </ToolButton>
            {menu === "font" && (
              <div className="absolute bottom-full left-0 z-20 mb-1 w-44 rounded-md border border-border bg-popover py-1 shadow-md">
                {FONTS.map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    onMouseDown={keep}
                    onClick={() => exec("fontName", f.value)}
                    className="block w-full px-3 py-1.5 text-left text-sm hover:bg-muted"
                    style={{ fontFamily: f.value }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          {divider}
          <div className="relative">
            <ToolButton disabled={disabled} title="Size" onClick={() => setMenu(menu === "size" ? null : "size")}>
              <span className="text-xs font-semibold">
                T<span className="text-[10px]">T</span>
              </span>
              <ChevronDown className="size-3" />
            </ToolButton>
            {menu === "size" && (
              <div className="absolute bottom-full left-0 z-20 mb-1 w-32 rounded-md border border-border bg-popover py-1 shadow-md">
                {SIZES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onMouseDown={keep}
                    onClick={() => exec("fontSize", s.value)}
                    className={cn(
                      "block w-full px-3 py-1.5 text-left hover:bg-muted",
                      s.value === "1" && "text-xs",
                      s.value === "3" && "text-sm",
                      s.value === "5" && "text-lg",
                      s.value === "7" && "text-2xl"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          {divider}
          <ToolButton disabled={disabled} title="Bold (Ctrl+B)" pressed={active.has("bold")} onClick={() => exec("bold")}>
            <Bold className="size-4" />
          </ToolButton>
          <ToolButton disabled={disabled} title="Italic (Ctrl+I)" pressed={active.has("italic")} onClick={() => exec("italic")}>
            <Italic className="size-4" />
          </ToolButton>
          <ToolButton
            disabled={disabled}
            title="Underline (Ctrl+U)"
            pressed={active.has("underline")}
            onClick={() => exec("underline")}
          >
            <Underline className="size-4" />
          </ToolButton>
          <div className="relative">
            <ToolButton disabled={disabled} title="Text colour" onClick={() => setMenu(menu === "color" ? null : "color")}>
              <Baseline className="size-4" />
              <ChevronDown className="size-3" />
            </ToolButton>
            {menu === "color" && (
              <div className="absolute bottom-full left-0 z-20 mb-1 flex gap-4 rounded-md border border-border bg-popover p-3 shadow-md">
                {(
                  [
                    ["Background colour", "hiliteColor"],
                    ["Text colour", "foreColor"],
                  ] as const
                ).map(([label, command]) => (
                  <div key={command}>
                    <p className="mb-2 text-xs font-medium text-muted-foreground">{label}</p>
                    <div className="grid grid-cols-8 gap-0.5">
                      {COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          title={c}
                          aria-label={`${label} ${c}`}
                          onMouseDown={keep}
                          onClick={() => exec(command, c)}
                          className="size-4 rounded-sm border border-black/10 hover:scale-125"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          {divider}
          <ToolButton disabled={disabled} title="Align left" pressed={active.has("justifyLeft")} onClick={() => exec("justifyLeft")}>
            <AlignLeft className="size-4" />
          </ToolButton>
          <ToolButton
            disabled={disabled}
            title="Align centre"
            pressed={active.has("justifyCenter")}
            onClick={() => exec("justifyCenter")}
          >
            <AlignCenter className="size-4" />
          </ToolButton>
          <ToolButton
            disabled={disabled}
            title="Align right"
            pressed={active.has("justifyRight")}
            onClick={() => exec("justifyRight")}
          >
            <AlignRight className="size-4" />
          </ToolButton>
          <ToolButton
            disabled={disabled}
            title="Numbered list"
            pressed={active.has("insertOrderedList")}
            onClick={() => exec("insertOrderedList")}
          >
            <ListOrdered className="size-4" />
          </ToolButton>
          <ToolButton
            disabled={disabled}
            title="Bulleted list"
            pressed={active.has("insertUnorderedList")}
            onClick={() => exec("insertUnorderedList")}
          >
            <List className="size-4" />
          </ToolButton>
          <ToolButton disabled={disabled} title="Indent less" onClick={() => exec("outdent")}>
            <IndentDecrease className="size-4" />
          </ToolButton>
          <ToolButton disabled={disabled} title="Indent more" onClick={() => exec("indent")}>
            <IndentIncrease className="size-4" />
          </ToolButton>
          <ToolButton disabled={disabled} title="Quote" onClick={() => exec("formatBlock", "blockquote")}>
            <Quote className="size-4" />
          </ToolButton>
          {divider}
          <ToolButton
            disabled={disabled}
            title="Strikethrough"
            pressed={active.has("strikeThrough")}
            onClick={() => exec("strikeThrough")}
          >
            <Strikethrough className="size-4" />
          </ToolButton>
          <div className="relative">
            <ToolButton disabled={disabled} title="Insert link (Ctrl+K)" onClick={openLinkMenu}>
              <Link2 className="size-4" />
            </ToolButton>
            {menu === "link" && (
              <form
                className="absolute bottom-full left-0 z-20 mb-1 flex w-72 flex-col gap-2 rounded-md border border-border bg-popover p-3 shadow-md"
                onSubmit={(e) => {
                  e.preventDefault();
                  insertLink();
                }}
              >
                <input
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Text to display"
                  className="h-8 rounded border border-border bg-background px-2 text-sm outline-none focus:border-primary"
                />
                <input
                  autoFocus
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="Web address or email"
                  className="h-8 rounded border border-border bg-background px-2 text-sm outline-none focus:border-primary"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setMenu(null)}
                    className="rounded px-3 py-1 text-sm text-muted-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!linkUrl.trim()}
                    className="rounded bg-primary px-3 py-1 text-sm text-primary-foreground disabled:opacity-50"
                  >
                    OK
                  </button>
                </div>
              </form>
            )}
          </div>
          <ToolButton disabled={disabled} title="Remove formatting" onClick={() => exec("removeFormat")}>
            <RemoveFormatting className="size-4" />
          </ToolButton>
        </div>
      )}
    </div>
  );
}
