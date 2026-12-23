// The row-level preview of what an upload does to a page, shared by every data page adapter
// (lib/library/adapters/*), the upload dialog, the review dialog and the page import dialogs.
// Plain module so client and server code can both import it.
//
// Counts are always exact; the row lists are capped at CHANGESET_ROW_CAP each so a 5,000-row
// file doesn't turn into a multi-megabyte jsonb column. `truncated` says some rows were left out.

export const CHANGESET_ROW_CAP = 500;

export type CellValue = string | number | boolean | null;

export interface FieldChange {
  field: string;
  before: CellValue;
  after: CellValue;
}

export interface RowChange {
  /** The row's key on the page (SKU, product name, slot time…). */
  key: string;
  /** Extra text to show next to the key, e.g. a product or factory name. */
  label?: string;
  /** Added rows: the values being written. Updated rows: only the fields that change. */
  fields: FieldChange[];
}

export interface RowIssue {
  /** Spreadsheet row number, when known. */
  line?: number;
  key?: string;
  message: string;
}

export interface ChangeSet {
  summary: { added: number; updated: number; deleted: number; unchanged: number; skipped: number };
  added: RowChange[];
  updated: RowChange[];
  deleted: RowChange[];
  /** Rows that won't be imported (bad value etc.). The rest still import. */
  skipped: RowIssue[];
  warnings: string[];
  /** Problems that stop the whole upload. A request with any can't be submitted. */
  blocking: string[];
  /** Plain-language notes about how this file is read, e.g. "Exported file: removed rows are deleted". */
  notes: string[];
  truncated: boolean;
}

export function emptyChangeSet(): ChangeSet {
  return {
    summary: { added: 0, updated: 0, deleted: 0, unchanged: 0, skipped: 0 },
    added: [],
    updated: [],
    deleted: [],
    skipped: [],
    warnings: [],
    blocking: [],
    notes: [],
    truncated: false,
  };
}

/** Builds a ChangeSet row by row, keeping exact counts and capped lists. */
export class ChangeSetBuilder {
  readonly cs = emptyChangeSet();

  private push(list: RowChange[] | RowIssue[], item: RowChange | RowIssue) {
    if (list.length < CHANGESET_ROW_CAP) (list as (RowChange | RowIssue)[]).push(item);
    else this.cs.truncated = true;
  }

  add(key: string, fields: FieldChange[] | Record<string, CellValue | undefined>, label?: string) {
    this.cs.summary.added++;
    this.push(this.cs.added, { key, label, fields: toFields(fields) });
  }

  /** Records an update only when at least one field differs; otherwise counts it unchanged. */
  update(key: string, fields: FieldChange[], label?: string): boolean {
    const changed = fields.filter((f) => !sameValue(f.before, f.after));
    if (changed.length === 0) {
      this.cs.summary.unchanged++;
      return false;
    }
    this.cs.summary.updated++;
    this.push(this.cs.updated, { key, label, fields: changed });
    return true;
  }

  remove(key: string, label?: string, fields: FieldChange[] = []) {
    this.cs.summary.deleted++;
    this.push(this.cs.deleted, { key, label, fields });
  }

  unchanged(n = 1) {
    this.cs.summary.unchanged += n;
  }

  skip(issue: RowIssue) {
    this.cs.summary.skipped++;
    this.push(this.cs.skipped, issue);
  }

  warn(message: string) {
    if (this.cs.warnings.length < CHANGESET_ROW_CAP) this.cs.warnings.push(message);
  }

  block(message: string) {
    this.cs.blocking.push(message);
  }

  note(message: string) {
    this.cs.notes.push(message);
  }

  build(): ChangeSet {
    return this.cs;
  }
}

function toFields(fields: FieldChange[] | Record<string, CellValue | undefined>): FieldChange[] {
  if (Array.isArray(fields)) return fields;
  return Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([field, after]) => ({ field, before: null, after: after as CellValue }));
}

/** Loose equality for diffing: numbers compare to 4 decimals, "" and null are both empty. */
export function sameValue(a: CellValue | undefined, b: CellValue | undefined): boolean {
  const norm = (v: CellValue | undefined) => (v === undefined || v === "" ? null : v);
  const x = norm(a);
  const y = norm(b);
  if (typeof x === "number" && typeof y === "number") return Math.abs(x - y) < 0.00005;
  return x === y;
}

/** A field change, for building updated rows: field(label, before, after). */
export function field(name: string, before: unknown, after: unknown): FieldChange {
  return { field: name, before: toCell(before), after: toCell(after) };
}

export function toCell(v: unknown): CellValue {
  if (v === undefined || v === null) return null;
  if (typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v;
  if (Array.isArray(v)) return v.join(", ");
  return String(v);
}

/** True when two change sets would do different things (used for "changed since submitted"). */
export function changeSetsDiffer(a: ChangeSet | null, b: ChangeSet | null): boolean {
  if (!a || !b) return false;
  const s1 = a.summary;
  const s2 = b.summary;
  if (s1.added !== s2.added || s1.updated !== s2.updated || s1.deleted !== s2.deleted) return true;
  const keys = (cs: ChangeSet) =>
    [...cs.added, ...cs.updated, ...cs.deleted].map((r) => `${r.key}|${JSON.stringify(r.fields)}`).sort().join("\n");
  return keys(a) !== keys(b);
}
