"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, ExternalLink, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getPageResources } from "@/lib/actions/library";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n/format";
import { fileExtension, formatBytes, type LibraryDocument } from "@/lib/library/constants";

/**
 * "Resources (n)" next to a page's title: the Central Library documents linked to this page.
 * Hidden when there are none.
 */
export function PageResourcesButton({ path }: { path?: string }) {
  const t = useT();
  const locale = useLocale();
  const current = usePathname();
  const pathname = path ?? current;
  const [docs, setDocs] = useState<LibraryDocument[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getPageResources(pathname)
      .then((res) => !cancelled && setDocs(res.data ?? []))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  if (docs.length === 0) return null;
  return (
    <>
      <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-muted-foreground" onClick={() => setOpen(true)}>
        <FolderOpen className="size-4" />
        {t("library.resources.button", { count: docs.length })}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("library.resources.title")}</DialogTitle>
            <DialogDescription>
              {t("library.resources.description")}{" "}
              <Link href="/library" className="text-primary hover:underline">
                {t("nav.library")}
              </Link>
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ul className="divide-y">
              {docs.map((d) => {
                const inline = fileExtension(d.fileName) === "pdf";
                return (
                  <li key={d.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">{d.title}</p>
                      {d.description && <p className="mt-0.5 text-sm whitespace-pre-wrap text-muted-foreground">{d.description}</p>}
                      <p className="mt-1 text-xs text-muted-foreground">
                        {d.fileName} · {formatBytes(d.size)} · {formatDate(locale, d.publishedAt, { dateStyle: "medium" })}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      nativeButton={false}
                      render={<a href={`/api/library/documents/${d.id}${inline ? "?inline=1" : ""}`} target={inline ? "_blank" : undefined} rel="noreferrer" />}
                    >
                      {inline ? <ExternalLink /> : <Download />} {inline ? t("library.open") : t("library.download")}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}
