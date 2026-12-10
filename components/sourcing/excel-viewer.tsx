"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Download, Minus, Plus } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/client";
import { readSourcingWorkbook, type ParsedWorkbook, type WorkbookSheet } from "@/lib/sourcing-workbook";
import type { SourcingFileRef } from "@/lib/sourcing-constants";
import { fileUrl, inputClass } from "./shared";

const GRID_WIDTH = 1220;
const cellName = (index: number, row: number) => String.fromCharCode(65 + index) + row;

/** 查看 Excel: a read-only view of the product's uploaded quote workbook, one sheet at a time. */
export function ExcelViewer({ workbook, onClose }: { workbook: SourcingFileRef | null; onClose: () => void }) {
  const t = useT();
  return (
    <Dialog open={workbook !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-6xl">
        <DialogHeader>
          <DialogTitle>{t("sourcing.excel.title")}</DialogTitle>
        </DialogHeader>
        <DialogBody>{workbook && <ExcelBody key={workbook.id} workbook={workbook} />}</DialogBody>
      </DialogContent>
    </Dialog>
  );
}

function ExcelBody({ workbook }: { workbook: SourcingFileRef }) {
  const t = useT();
  const [book, setBook] = useState<ParsedWorkbook | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(fileUrl(workbook.id, true))
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(t("sourcing.excel.cannotPreview")))))
      .then((blob) => readSourcingWorkbook(new File([blob], workbook.fileName), t))
      .then((parsed) => !cancelled && setBook(parsed))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e.message : t("sourcing.excel.cannotPreview")));
    return () => {
      cancelled = true;
    };
  }, [workbook, t]);

  // Picture blobs → object URLs for the lifetime of this view.
  const urls = useMemo(() => Object.fromEntries(Object.entries(book?.images ?? {}).map(([k, blob]) => [k, URL.createObjectURL(blob)])), [book]);
  useEffect(() => () => Object.values(urls).forEach((u) => URL.revokeObjectURL(u)), [urls]);

  useLayoutEffect(() => {
    if (!fit || !book) return;
    const apply = () => scrollRef.current && setZoom(Math.min(1, scrollRef.current.clientWidth / GRID_WIDTH));
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [fit, book]);

  if (error) return <p className="py-10 text-center text-sm text-destructive">{error}</p>;
  if (!book) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">{t("sourcing.excel.loading")}</p>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const step = (delta: number) => {
    setFit(false);
    setZoom((z) => Math.min(1.8, Math.max(0.25, z + delta)));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm">
          {t("sourcing.excel.sheet")}
          <select className={cn(inputClass, "w-auto")} value={sheetIndex} onChange={(e) => setSheetIndex(Number(e.target.value))}>
            {book.sheets.map((s, i) => (
              <option key={i} value={i}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="outline" size="sm" nativeButton={false} render={<a href={fileUrl(workbook.id, true)} />}>
            <Download /> {t("sourcing.excel.download")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => step(-0.15)} aria-label={t("sourcing.excel.zoomOut")}>
            <Minus />
          </Button>
          <output className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</output>
          <Button variant="outline" size="sm" onClick={() => step(0.15)} aria-label={t("sourcing.excel.zoomIn")}>
            <Plus />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFit(false);
              setZoom(1);
            }}
          >
            100%
          </Button>
          <Button variant={fit ? "secondary" : "outline"} size="sm" onClick={() => setFit(true)}>
            {t("sourcing.excel.fit")}
          </Button>
        </div>
      </div>
      <div ref={scrollRef} tabIndex={0} role="region" aria-label={t("sourcing.excel.preview")} className="max-h-[65vh] overflow-auto rounded-md border bg-background">
        <SheetGrid sheet={book.sheets[sheetIndex]} urls={urls} zoom={zoom} imageAlt={t("sourcing.excel.imageAlt")} />
      </div>
    </div>
  );
}

function SheetGrid({ sheet, urls, zoom, imageAlt }: { sheet: WorkbookSheet; urls: Record<string, string>; zoom: number; imageAlt: string }) {
  const { cells } = sheet;
  const keys = Object.keys(cells);
  const maxRow = Math.min(220, Math.max(1, ...keys.map((k) => Number(k.match(/\d+$/)?.[0] ?? 0)), ...Object.keys(sheet.imageCells).map(Number)));
  const maxCol = Math.max(8, Math.min(15, Math.max(0, ...keys.map((k) => k.charCodeAt(0) - 64))));

  const covered = new Set<string>();
  const spans = new Map<string, { cols: number; rows: number }>();
  for (const ref of sheet.merges) {
    const parts = ref.match(/^([A-O])(\d+):([A-O])(\d+)$/);
    if (!parts) continue;
    const [, c0, r0, c1, r1] = parts;
    const first = c0.charCodeAt(0) - 65;
    const last = Math.min(maxCol - 1, c1.charCodeAt(0) - 65);
    const top = Number(r0);
    const bottom = Math.min(maxRow, Number(r1));
    if (last < first || bottom < top) continue;
    spans.set(c0 + top, { cols: last - first + 1, rows: bottom - top + 1 });
    for (let r = top; r <= bottom; r++) for (let c = first; c <= last; c++) if (r !== top || c !== first) covered.add(cellName(c, r));
  }

  return (
    <table className="border-collapse text-xs [&_td]:border [&_td]:px-1.5 [&_td]:py-1 [&_td]:align-top [&_th]:border [&_th]:bg-muted [&_th]:px-1.5 [&_th]:font-normal [&_th]:text-muted-foreground" style={{ zoom }}>
      <thead>
        <tr>
          <th />
          {Array.from({ length: maxCol }, (_, j) => (
            <th key={j} scope="col" className="min-w-20">
              {String.fromCharCode(65 + j)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: maxRow }, (_, i) => {
          const r = i + 1;
          const band = /^(?:工厂|公司资料|图片|照片)/.test(cells["A" + r] ?? "");
          return (
            <tr key={r} className={cn(band && "bg-emerald-50 font-medium dark:bg-emerald-500/10")}>
              <th scope="row">{r}</th>
              {Array.from({ length: maxCol }, (_, j) => {
                const key = cellName(j, r);
                if (covered.has(key)) return null;
                const span = spans.get(key) ?? { cols: 1, rows: 1 };
                const picture = j === 0 ? urls[sheet.imageCells[r]] : undefined;
                return (
                  <td key={key} colSpan={span.cols} rowSpan={span.rows} className="max-w-72 whitespace-pre-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {picture ? <img src={picture} alt={imageAlt} className="max-h-24 max-w-32 object-contain" /> : cells[key]}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
