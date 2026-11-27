/**
 * HTML helpers for outgoing Company Inbox mail. Deliberately a plain module (not
 * "use server") so both the mail actions and tests can import it.
 *
 * Staff compose replies in a contentEditable rich-text editor, so the HTML that
 * reaches the server is browser-generated, but it is still client input: it is
 * run through a strict allowlist before being sent to anyone. Incoming mail is
 * still only ever rendered as plain text in the portal (see mail.ts).
 */

const ALLOWED_TAGS = new Set([
  "a",
  "b",
  "blockquote",
  "br",
  "div",
  "em",
  "font",
  "i",
  "li",
  "ol",
  "p",
  "s",
  "span",
  "strike",
  "strong",
  "u",
  "ul",
]);

const VOID_TAGS = new Set(["br"]);

const ALLOWED_STYLE_PROPS = new Set([
  "background-color",
  "color",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "margin-left",
  "padding-left",
  "text-align",
  "text-decoration",
  "text-decoration-line",
]);

const MAX_HTML_LENGTH = 500_000;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");
}

function sanitizeStyle(style: string): string {
  const kept: string[] = [];
  for (const decl of style.split(";")) {
    const idx = decl.indexOf(":");
    if (idx < 0) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const value = decl.slice(idx + 1).trim();
    if (!ALLOWED_STYLE_PROPS.has(prop) || !value) continue;
    // No url(), expressions, escapes or anything that could break out of the attribute.
    if (/url\s*\(|expression|javascript:|[<>"\\]/i.test(value)) continue;
    kept.push(`${prop}: ${value}`);
  }
  return kept.join("; ");
}

function sanitizeAttrs(tag: string, raw: string): string {
  const out: string[] = [];
  const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(raw))) {
    const name = m[1].toLowerCase();
    const value = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "").trim();
    if (name === "style") {
      const style = sanitizeStyle(value);
      if (style) out.push(`style="${escapeHtml(style)}"`);
    } else if (tag === "a" && name === "href") {
      if (/^(https?:|mailto:)/i.test(value)) out.push(`href="${escapeHtml(value)}"`);
    } else if (tag === "font" && name === "color") {
      if (/^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i.test(value)) out.push(`color="${escapeHtml(value)}"`);
    } else if (tag === "font" && name === "size") {
      if (/^[1-7]$/.test(value)) out.push(`size="${value}"`);
    } else if (tag === "font" && name === "face") {
      if (/^[\w\s,'-]+$/.test(value)) out.push(`face="${escapeHtml(value)}"`);
    } else if (name === "dir" && /^(ltr|rtl|auto)$/i.test(value)) {
      out.push(`dir="${value.toLowerCase()}"`);
    }
  }
  if (tag === "a" && out.some((a) => a.startsWith("href="))) {
    out.push('target="_blank"', 'rel="noopener noreferrer"');
  }
  return out.length ? ` ${out.join(" ")}` : "";
}

/** Strips everything but basic formatting tags/attributes from editor HTML. */
export function sanitizeEmailHtml(html: string): string {
  const input = html
    .slice(0, MAX_HTML_LENGTH)
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|head|title|iframe|object|embed|svg|math|template|textarea|select)\b[\s\S]*?<\/\1\s*>/gi, "");

  return input.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>?/g, (full, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (full.startsWith("</")) return VOID_TAGS.has(tag) ? "" : `</${tag}>`;
    return `<${tag}${sanitizeAttrs(tag, rawAttrs)}>`;
  });
}

/** Plain-text alternative of editor HTML: block ends become line breaks. */
export function emailHtmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<li\b[^>]*>/gi, "• ")
      .replace(/<\/(div|p|li|blockquote|ul|ol)>/gi, "\n")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Plain text (e.g. the quoted original) as HTML with its line breaks kept. */
export function textToEmailHtml(text: string): string {
  return escapeHtml(text).replace(/\r?\n/g, "<br>");
}
