"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useT } from "@/lib/i18n/client";
import { fileExtension } from "@/lib/library/constants";

const MAX_ROWS = 200;
const MAX_COLS = 30;

type Sheet = { name: string; rows: string[][]; total: number };

/**
 * Lets a reviewer look at an uploaded file without leaving the portal: spreadsheets as a table
 * (first MAX_ROWS rows of each sheet), PDFs inline. Word and PowerPoint are download-only.
 */
export function FileViewer({ url, fileName }: { url: string; fileName: string }) {
  const t = useT();
  const ext = fileExtension(fileName);
  const downloadUrl = url.replace(/[?&]inline=1/, "");

  return (
    <div className="space-y-2">
      <a href={downloadUrl} className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
        <Download className="size-4" />
        {t("library.review.download", { file: fileName })}
      </a>
      {ext === "pdf" && <iframe src={url} title={fileName} className="h-[480px] w-full rounded-lg border" />}
      {["xlsx", "xls", "csv"].includes(ext) && <SpreadsheetView url={url} />}
      {["doc", "docx", "ppt", "pptx"].includes(ext) && <p className="text-sm text-muted-foreground">{t("library.review.noPreview")}</p>}
    </div>
  );
}

function SpreadsheetView({ url }: { url: string }) {
  const t = useT();
  const [sheets, setSheets] = useState<Sheet[] | null>(null);
  const [error, setError] = useState(false);
  const [active, setActive] = useState("0");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(String(res.status));
        const XLSX = await import("xlsx");
        const wb = XLSX.read(await res.arrayBuffer(), { type: "array" });
        // The export marker sheet is very hidden; skip hidden sheets like Excel does.
        const visible = wb.SheetNames.filter((_, i) => !wb.Workbook?.Sheets?.[i]?.Hidden);
        const parsed = visible.map((name) => {
          const matrix = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: "" }) as unknown[][];
          return {
            name,
            total: matrix.length,
            rows: matrix.slice(0, MAX_ROWS).map((r) => r.slice(0, MAX_COLS).map((c) => String(c ?? ""))),
          };
        });
        if (!cancelled) setSheets(parsed);
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (error) return <p className="text-sm text-destructive">{t("library.review.cannotPreview")}</p>;
  if (!sheets) return <Skeleton className="h-64 w-full" />;
  const sheet = sheets[Number(active)] ?? sheets[0];
  if (!sheet) return null;

  return (
    <div className="space-y-2">
      {sheets.length > 1 && (
        <SegmentedControl value={active} onValueChange={setActive} options={sheets.map((s, i) => ({ value: String(i), label: s.name }))} />
      )}
      <div className="max-h-[420px] overflow-auto rounded-lg border">
        <table className="w-full border-collapse text-xs">
          <tbody>
            {sheet.rows.map((row, i) => (
              <tr key={i} className={i === 0 ? "bg-muted/60 font-medium" : "even:bg-muted/20"}>
                <td className="sticky left-0 border-r bg-muted/60 px-1.5 py-1 text-right text-muted-foreground">{i + 1}</td>
                {row.map((cell, j) => (
                  <td key={j} className="max-w-[240px] truncate border-r border-b px-2 py-1" title={cell}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sheet.total > MAX_ROWS && <p className="text-xs text-muted-foreground">{t("library.review.firstRows", { max: MAX_ROWS, total: sheet.total })}</p>}
    </div>
  );
}
