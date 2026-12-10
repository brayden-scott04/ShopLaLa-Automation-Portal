// Reads the "新品寻源" quote template (public/sourcing/quote-template.xlsx) in the BROWSER and turns it
// into factories + quote lines. Ported from the prototype (assets/采购寻源.html), which ran entirely
// client-side. It stays client-side here: a workbook with photos is often bigger than the ~4.5 MB
// Vercel request limit, so only the parsed result (small JSON) and the photos, one by one, are sent.
//
// Browser APIs only (DOMParser, DecompressionStream, Blob). Never import this from server code.
//
// The Chinese header text below ("公司资料", "图片", …) is the template's own wording and is matched
// literally, whatever the portal language. Messages go through the caller's translator.

import type { Translator } from "@/lib/i18n/translate";
import {
  MAX_IMPORT_QUOTES,
  MAX_IMPORT_SUPPLIERS,
  MAX_WORKBOOK_BYTES,
  compareKey,
  isHttpUrl,
  isMissing,
  type MergeKey,
  type QuoteFields,
  type SupplierFields,
} from "@/lib/sourcing-constants";

const MB = 1024 * 1024;
const MAX_SHEETS = 35;
const MAX_IMAGE_BYTES = 20 * MB;

export interface WorkbookSheet {
  name: string;
  cells: Record<string, string>;
  /** Cells holding an Excel error value (#REF!, #DIV/0!…). */
  errors: string[];
  /** Row number → picture path, for pictures anchored in column A. */
  imageCells: Record<number, string>;
  merges: string[];
}

export interface ParsedWorkbook {
  sheets: WorkbookSheet[];
  images: Record<string, Blob>;
}

/** One quote line ready for importSourcingWorkbook(). */
export interface ImportQuote extends QuoteFields {
  /** Picture path inside the workbook, uploaded separately after the import. */
  imageRef: string | null;
  imageUrl: string;
  merged: Partial<Record<MergeKey, string>> | null;
}

export interface ImportSupplier extends SupplierFields {
  overview: string;
  quotes: ImportQuote[];
}

class WorkbookError extends Error {}

const xmlTags = (doc: Document | Element, tag: string) => Array.from(doc.getElementsByTagNameNS("*", tag));
const cellName = (index: number, row: number) => String.fromCharCode(65 + index) + row;

// ── Zip / XML reading ────────────────────────────────────────────────────────

async function openExcelZip(file: File, t: Translator) {
  const fail = (key: Parameters<Translator>[0], vars?: Record<string, string | number>) => new WorkbookError(t(key, vars));
  if (file.size > MAX_WORKBOOK_BYTES) throw fail("sourcing.workbook.tooLarge", { mb: MAX_WORKBOOK_BYTES / MB });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = bytes.length - 22;
  const limit = Math.max(0, bytes.length - 65557);
  while (end >= limit && data.getUint32(end, true) !== 0x06054b50) end--;
  if (end < limit) throw fail("sourcing.workbook.cantOpen");
  const count = data.getUint16(end + 10, true);
  let offset = data.getUint32(end + 16, true);
  const files = new Map<string, { method: number; length: number; size: number; at: number }>();
  const decoder = new TextDecoder("utf-8");
  if (count > 4000) throw fail("sourcing.workbook.tooManyFiles");
  for (let i = 0; i < count; i++) {
    if (offset + 46 > bytes.length || data.getUint32(offset, true) !== 0x02014b50) throw fail("sourcing.workbook.corrupt");
    const length = data.getUint16(offset + 28, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + length));
    files.set(name, {
      method: data.getUint16(offset + 10, true),
      length: data.getUint32(offset + 20, true),
      size: data.getUint32(offset + 24, true),
      at: data.getUint32(offset + 42, true),
    });
    offset += 46 + length + data.getUint16(offset + 30, true) + data.getUint16(offset + 32, true);
  }

  async function read(name: string): Promise<Uint8Array | null> {
    const entry = files.get(name);
    if (!entry) return null;
    if (entry.size > 12 * MB) throw fail("sourcing.workbook.partTooLarge");
    if (entry.at + 30 > bytes.length || data.getUint32(entry.at, true) !== 0x04034b50) throw fail("sourcing.workbook.zipCorrupt");
    const start = entry.at + 30 + data.getUint16(entry.at + 26, true) + data.getUint16(entry.at + 28, true);
    if (start + entry.length > bytes.length) throw fail("sourcing.workbook.zipIncomplete");
    const packed = bytes.subarray(start, start + entry.length);
    if (entry.method === 0) return packed;
    if (entry.method !== 8) throw fail("sourcing.workbook.zipMethod");
    const stream = new Blob([packed as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const reader = stream.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > entry.size) {
        await reader.cancel();
        throw fail("sourcing.workbook.zipLength");
      }
      chunks.push(value);
    }
    if (total !== entry.size) throw fail("sourcing.workbook.zipIncomplete");
    const plain = new Uint8Array(total);
    let cursor = 0;
    for (const part of chunks) {
      plain.set(part, cursor);
      cursor += part.length;
    }
    return plain;
  }

  async function xml(name: string): Promise<Document | null> {
    const binary = await read(name);
    if (!binary) return null;
    const doc = new DOMParser().parseFromString(decoder.decode(binary), "application/xml");
    if (doc.querySelector("parsererror")) throw fail("sourcing.workbook.xmlBad");
    return doc;
  }

  return { read, xml };
}

type Zip = Awaited<ReturnType<typeof openExcelZip>>;

function zipPath(part: string, target: string) {
  return new URL(target, "https://excel.invalid/" + part).pathname.slice(1);
}

async function relations(zip: Zip, part: string): Promise<Map<string, string>> {
  const slash = part.lastIndexOf("/");
  const dir = part.slice(0, slash + 1);
  const doc = await zip.xml(dir + "_rels/" + part.slice(slash + 1) + ".rels");
  if (!doc) return new Map();
  return new Map(
    xmlTags(doc, "Relationship")
      .filter((el) => el.getAttribute("TargetMode") !== "External")
      .map((el) => [el.getAttribute("Id") ?? "", zipPath(part, el.getAttribute("Target") ?? "")])
  );
}

/** Reads every sheet's text, merged ranges and column-A pictures. Throws with a translated message. */
export async function readSourcingWorkbook(file: File, t: Translator): Promise<ParsedWorkbook> {
  try {
    return await readWorkbookInner(file, t);
  } catch (error) {
    if (error instanceof WorkbookError) throw error;
    // RangeError & co. from a malformed file: one friendly message rather than a stack trace.
    throw new WorkbookError(t("sourcing.detail.excelStructure"));
  }
}

async function readWorkbookInner(file: File, t: Translator): Promise<ParsedWorkbook> {
  if (!/\.xlsx$/i.test(file.name)) throw new WorkbookError(t("sourcing.workbook.notXlsx"));
  const zip = await openExcelZip(file, t);
  const book = await zip.xml("xl/workbook.xml");
  if (!book) throw new WorkbookError(t("sourcing.workbook.noWorkbook"));
  const rel = await relations(zip, "xl/workbook.xml");
  const strings = await zip.xml("xl/sharedStrings.xml");
  const shared = strings ? xmlTags(strings, "si").map((el) => xmlTags(el, "t").map((x) => x.textContent).join("")) : [];
  const sheetNodes = xmlTags(book, "sheet");
  if (sheetNodes.length > MAX_SHEETS) throw new WorkbookError(t("sourcing.workbook.tooManySheets", { max: MAX_SHEETS }));

  const sheets: WorkbookSheet[] = [];
  const images: Record<string, Blob> = {};
  let imageBytes = 0;
  for (const node of sheetNodes) {
    const name = node.getAttribute("name") ?? "";
    const part = rel.get(node.getAttribute("r:id") ?? "");
    if (!part) throw new WorkbookError(t("sourcing.workbook.sheetMissing", { sheet: name }));
    const doc = await zip.xml(part);
    if (!doc) throw new WorkbookError(t("sourcing.workbook.sheetUnreadable", { sheet: name }));

    const cells: Record<string, string> = {};
    const errors: string[] = [];
    for (const el of xmlTags(doc, "c")) {
      const addr = el.getAttribute("r");
      const type = el.getAttribute("t");
      if (!addr) continue;
      const raw = xmlTags(el, "v")[0]?.textContent ?? "";
      const value =
        type === "s" ? shared[Number(raw)] ?? "" : type === "inlineStr" ? xmlTags(el, "t").map((x) => x.textContent).join("") : raw;
      if (type === "e") errors.push(addr);
      if (value.trim()) cells[addr] = value.trim();
    }

    const imageCells: Record<number, string> = {};
    const drawing = xmlTags(doc, "drawing")[0];
    if (drawing) {
      const drawPath = (await relations(zip, part)).get(drawing.getAttribute("r:id") ?? "");
      const drawDoc = drawPath ? await zip.xml(drawPath) : null;
      if (drawPath && drawDoc) {
        const drawRels = await relations(zip, drawPath);
        for (const anchor of [...xmlTags(drawDoc, "oneCellAnchor"), ...xmlTags(drawDoc, "twoCellAnchor")]) {
          const from = xmlTags(anchor, "from")[0];
          const blip = xmlTags(anchor, "blip")[0];
          if (!from || !blip || xmlTags(from, "col")[0]?.textContent !== "0") continue;
          const row = Number(xmlTags(from, "row")[0]?.textContent) + 1;
          const picture = drawRels.get(blip.getAttribute("r:embed") ?? "");
          if (!picture || imageCells[row]) continue;
          const format = picture.match(/\.(jpe?g|png|gif|webp)$/i)?.[1].toLowerCase();
          if (!format) continue;
          if (!images[picture]) {
            const bin = await zip.read(picture);
            if (!bin) continue;
            imageBytes += bin.length;
            if (imageBytes > MAX_IMAGE_BYTES) throw new WorkbookError(t("sourcing.workbook.imagesTooLarge", { mb: MAX_IMAGE_BYTES / MB }));
            images[picture] = new Blob([bin as BlobPart], { type: "image/" + (format === "jpg" ? "jpeg" : format) });
          }
          imageCells[row] = picture;
        }
      }
    }
    const merges = xmlTags(doc, "mergeCell").map((el) => el.getAttribute("ref") ?? "");
    sheets.push({ name, cells, errors, imageCells, merges });
  }
  return { sheets, images };
}

// ── Template → factories and quotes ──────────────────────────────────────────

/** Template headers (Chinese, matched literally) and the quote field each column fills. */
const COLUMNS_V1: [string, QuoteKey][] = [
  ["图片", "image"],
  ["颜色", "color"],
  ["尺寸", "size"],
  ["价格", "price"],
  ["每套件数", "setQty"],
  ["内箱尺寸（cm）", "innerSize"],
  ["内箱重量（kg）", "innerWeight"],
  ["外箱尺寸（cm）", "outerSize"],
  ["装箱量", "cartonQty"],
  ["整箱毛重（kg）", "cartonWeight"],
  ["样品状态", "status"],
  ["材质", "material"],
  ["MOQ", "moq"],
  ["备注", "remarks"],
];
/** Current template: 配件配置 (accessories) is the third column. */
const COLUMNS_V2: [string, QuoteKey][] = [...COLUMNS_V1.slice(0, 2), ["配件配置", "config"], ...COLUMNS_V1.slice(2)];

type QuoteKey = keyof QuoteFields | "image";

/** "…；铁链款" or "… + 网兜" → the accessory, for legacy sheets that had no accessories column. */
function sourceAccessory(style: string, material: string): string {
  return (
    String(style || "").match(/(?:^|[；;])(铁链|网兜|棉绳)款(?=\d|[，、；;\s]|$)/)?.[1] ||
    String(material || "").match(/[+＋]\s*(铁链|网兜|棉绳)\s*$/)?.[1] ||
    ""
  );
}

function legacyPricePairs(value: string): [string, string][] {
  return Array.from(String(value || "").matchAll(/(\d+(?:\.\d+)?\s*(?:英寸|寸))\s*[-–—:：]\s*(\d+(?:\.\d+)?)/g), (m) => [m[1], m[2] + " 元"]);
}

function blankSupplier(): ImportSupplier {
  return {
    company: "",
    address: "",
    companyType: "",
    amazonExperience: "",
    productLink: "",
    shopUrl: "",
    packaging: "",
    note: "",
    sampleFee: "",
    sampleTime: "",
    leadTime: "",
    labeling: "",
    overview: "",
    quotes: [],
  };
}

function blankQuote(): ImportQuote {
  return {
    color: "",
    config: "",
    size: "",
    price: "",
    setQty: "",
    innerSize: "",
    innerWeight: "",
    outerSize: "",
    cartonQty: "",
    cartonWeight: "",
    status: "",
    material: "",
    moq: "",
    remarks: "",
    imageRef: null,
    imageUrl: "",
    merged: null,
  };
}

/**
 * Validates the template and returns its factories. `issues` non-empty = nothing should be
 * imported; each one names the sheet and cell to fix, as the prototype did.
 */
export function readFactoryQuotes(workbook: ParsedWorkbook, t: Translator): { suppliers: ImportSupplier[]; issues: string[] } {
  const issues: string[] = [];
  const suppliers: ImportSupplier[] = [];
  const names = new Set<string>();

  for (const sheet of workbook.sheets) {
    const { cells } = sheet;
    const read = (col: string, row: number) => cells[col + row] || "";
    const error = (address: string, message: string) => issues.push(t("sourcing.workbook.issue", { sheet: sheet.name, cell: address, message }));
    for (const address of sheet.errors) error(address, t("sourcing.workbook.cellError"));
    if (!Object.keys(cells).length) continue;

    const rows = [
      ...new Set([...Object.keys(cells).map((key) => Number(key.match(/\d+$/)?.[0])), ...Object.keys(sheet.imageCells).map(Number)]),
    ].sort((a, b) => a - b);
    const starts = rows.filter(
      (row) => read("A", row) === "公司资料" || (/^工厂\s*\d+$/.test(read("A", row - 1)) && read("D", row) === "产品与包装")
    );

    const add = (s: ImportSupplier, address: string) => {
      const key = compareKey(s.company);
      if (!key) return error(address, t("sourcing.workbook.needCompany"));
      if (names.has(key)) return error(address, t("sourcing.workbook.dupCompany"));
      names.add(key);
      suppliers.push(s);
    };
    const sourcePhoto = (row: number, text: string): { imageRef?: string; imageUrl?: string } => {
      if (sheet.imageCells[row]) return { imageRef: sheet.imageCells[row] };
      if (isMissing(text)) return {};
      if (isHttpUrl(text)) return { imageUrl: text };
      error("A" + row, t("sourcing.workbook.photoCell"));
      return {};
    };

    if (starts.length) {
      for (const [index, group] of starts.entries()) {
        const r = group + 1;
        const header = group + 5;
        const stop = (starts[index + 1] ?? Infinity) - 1;
        const rawRows = rows.filter((row) => row > header && row < stop);
        const withConfig = compareKey(read("C", header)) === compareKey("配件配置");
        const columns = withConfig ? COLUMNS_V2 : COLUMNS_V1;
        const keys = columns.map(([, key]) => key);
        const mergeColumns = withConfig ? "ABC" : "AB";

        // Merged photo / colour / accessories cells that span several quote rows.
        const mergedCells = new Map<string, { first: number; photo: { imageRef?: string; imageUrl?: string } | null }>();
        for (const ref of sheet.merges) {
          const parts = ref.match(/^([ABC])(\d+):\1(\d+)$/);
          if (!parts) continue;
          const [, column, startText, endText] = parts;
          const first = Number(startText);
          const last = Number(endText);
          if (!mergeColumns.includes(column) || first <= header || last >= stop || last <= first) continue;
          const covered = rawRows.filter((row) => row >= first && row <= last);
          if (!covered.length) continue;
          const photo = column === "A" ? sourcePhoto(covered.find((row) => sheet.imageCells[row]) ?? first, read("A", first)) : null;
          const merge = { first, photo };
          for (const row of covered) mergedCells.set(column + row, merge);
        }

        const [productCol, sampleCol] = withConfig ? ["F", "K"] : ["E", "J"];
        columns.forEach(([title], col) => {
          const coordinate = cellName(col, header);
          if (compareKey(cells[coordinate]) !== compareKey(title)) error(coordinate, t("sourcing.workbook.header", { title }));
        });

        const s: ImportSupplier = {
          ...blankSupplier(),
          company: read("B", r),
          address: read("B", r + 1),
          companyType: read("B", r + 2),
          amazonExperience: read("B", r + 3),
          productLink: read(productCol, r),
          shopUrl: read(productCol, r + 1),
          packaging: read(productCol, r + 2),
          note: read(productCol, r + 3),
          sampleFee: read(sampleCol, r),
          sampleTime: read(sampleCol, r + 1),
          leadTime: read(sampleCol, r + 2),
          labeling: read(sampleCol, r + 3),
        };

        for (const row of rawRows) {
          const at = (key: QuoteKey) => cellName(keys.indexOf(key), row);
          const values = keys.map((_, col) => cells[cellName(col, row)] || "");
          if (!values.some((value) => !isMissing(value)) && !sheet.imageCells[row]) continue;
          const raw = Object.fromEntries(keys.map((key, i) => [key, values[i]])) as Record<QuoteKey, string>;
          const merged: Partial<Record<MergeKey, string>> = {};
          for (const column of mergeColumns) {
            const m = mergedCells.get(column + row);
            if (!m) continue;
            const key = keys[column.charCodeAt(0) - 65];
            raw[key] = read(column, m.first);
            merged[key as MergeKey] = column + m.first;
          }
          if (!isMissing(raw.price) && !/^([¥￥$]\s*)?\d[\d,.]*(?:\s*(?:人民币|RMB|CNY|USD|元|美元|[￥¥$]))?(?:\s*(?:[/／]|每)\s*[\p{L}\d\s]+)?$/iu.test(raw.price)) {
            error(at("price"), t("sourcing.workbook.price"));
          }
          if (!isMissing(raw.price) && isMissing(raw.size)) error(at("size"), t("sourcing.workbook.sizeMissing"));
          if ((raw.size.match(/\d+(?:\.\d+)?\s*(?:寸|英寸|in\b|[″"])/gi) || []).length > 1) error(at("size"), t("sourcing.workbook.oneSize"));
          for (const [key, label] of [
            ["innerSize", t("sourcing.workbook.innerLabel")],
            ["outerSize", t("sourcing.workbook.outerLabel")],
          ] as const) {
            if (!isMissing(raw[key]) && !/^\s*\d+(?:\.\d+)?\s*[×xX*＊]\s*\d+(?:\.\d+)?\s*[×xX*＊]\s*\d+(?:\.\d+)?\s*(?:cm|厘米)?\s*$/i.test(raw[key])) {
              error(at(key), t("sourcing.workbook.boxDims", { label }));
            }
          }
          for (const key of ["innerWeight", "cartonWeight"] as const) {
            if (!isMissing(raw[key]) && !/^\d+(?:\.\d+)?\s*(?:kg|千克|公斤)?$/i.test(raw[key])) error(at(key), t("sourcing.workbook.weight"));
          }
          const photo = mergedCells.get("A" + row)?.photo ?? sourcePhoto(row, raw.image);
          const { image: _image, ...fields } = raw;
          void _image;
          s.quotes.push({
            ...blankQuote(),
            ...fields,
            imageRef: photo.imageRef ?? null,
            imageUrl: photo.imageUrl ?? "",
            merged: Object.keys(merged).length ? merged : null,
          });
        }
        const filled = Object.entries(s).some(([key, value]) => key !== "quotes" && typeof value === "string" && !isMissing(value));
        if (filled || s.quotes.length) add(s, "B" + r);
      }
    } else if (/公司(?:名字|名称|全称)/.test(read("A", 1)) && /价格|报价/.test(read("G", 9))) {
      // The purchasing team's older per-factory sheet: one factory per tab.
      const company = read("B", 1);
      if (!/^(sheet\d+|工厂\s*\d+|供应商\s*\d+)$/i.test(sheet.name) && company && compareKey(sheet.name) !== compareKey(company)) {
        error("B1", t("sourcing.workbook.sheetCompany", { sheet: sheet.name, company }));
      }
      const s: ImportSupplier = {
        ...blankSupplier(),
        company,
        address: read("B", 2),
        productLink: read("B", 3),
        overview: read("C", 1),
        packaging: read("B", 4),
        amazonExperience: read("H", 1),
        companyType: read("H", 2),
        sampleFee: read("H", 3),
        sampleTime: read("H", 4),
        leadTime: read("H", 5),
        labeling: read("H", 6),
        note: [read("C", 7), read("E", 7)].filter(Boolean).join("；"),
      };
      for (const row of rows.filter((x) => x >= 10)) {
        const price = read("G", row);
        const size = read("C", row);
        if (![price, size, read("D", row), read("E", row), read("F", row), read("H", row)].some((v) => !isMissing(v)) && !sheet.imageCells[row]) continue;
        const pairs = legacyPricePairs(price);
        const photo = sourcePhoto(row, read("A", row));
        const common: ImportQuote = {
          ...blankQuote(),
          imageRef: photo.imageRef ?? null,
          imageUrl: photo.imageUrl ?? "",
          color: read("D", row),
          config: sourceAccessory(size, read("E", row)),
          material: read("E", row),
          moq: read("F", row),
          remarks: [read("H", row), size].filter(Boolean).join("；"),
          innerSize: read("B", 4),
          outerSize: read("B", 8),
        };
        if (pairs.length) {
          for (const [dimension, amount] of pairs) s.quotes.push({ ...common, size: dimension, price: amount });
        } else {
          if (!isMissing(price) && !/\d/.test(price)) error("G" + row, t("sourcing.workbook.legacyPrice"));
          s.quotes.push({ ...common, size, price });
        }
      }
      add(s, "B1");
    } else {
      error("A1", t("sourcing.workbook.noBlock"));
    }
  }

  if (!suppliers.length && !issues.length) issues.push(t("sourcing.workbook.empty"));
  const quoteCount = suppliers.reduce((n, s) => n + s.quotes.length, 0);
  if (suppliers.length > MAX_IMPORT_SUPPLIERS || quoteCount > MAX_IMPORT_QUOTES) {
    issues.push(t("sourcing.workbook.tooMany", { suppliers: MAX_IMPORT_SUPPLIERS, quotes: MAX_IMPORT_QUOTES }));
  }
  return { suppliers, issues };
}
