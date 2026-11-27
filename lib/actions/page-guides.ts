"use server";

import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getSession } from "@/lib/session";
import { canManageProfiles } from "@/lib/roles";
import { getT } from "@/lib/i18n/server";

// Page guides: the SOP note behind the "Page guide" button in every <PageHeader>. Everyone signed in
// reads; admins and leaders write. Reads use the RLS client, writes the service client after the
// role check. Keyed by URL path, so a guide follows the page, not the nav entry.

type Result<T> = { data: T | null; error: string | null };

export interface PageGuide {
  bodyEn: string;
  bodyZh: string;
  updatedAt: string | null;
  updatedBy: string | null;
  canEdit: boolean;
}

/** Matches the CHECK constraints in sql/page_guides_migration.sql. */
const MAX_BODY = 20000;
const PATH_RE = /^\/[a-z0-9/_-]*$/;

function normalizePath(path: string): string | null {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return PATH_RE.test(p) ? p : null;
}

export async function getPageGuide(path: string): Promise<Result<PageGuide>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  const key = normalizePath(path);
  if (!key) return { data: null, error: "Not found" };

  const client = await createClient();
  const { data, error } = await client
    .from("page_guides")
    .select("body_en, body_zh, updated_at, updated_by")
    .eq("path", key)
    .maybeSingle();
  if (error) return { data: null, error: error.message };

  return {
    data: {
      bodyEn: data?.body_en ?? "",
      bodyZh: data?.body_zh ?? "",
      updatedAt: data?.updated_at ?? null,
      updatedBy: data?.updated_by ?? null,
      canEdit: canManageProfiles(session.role),
    },
    error: null,
  };
}

/** Saves both languages. Blank English and 中文 deletes the guide. */
export async function savePageGuide(path: string, bodyEn: string, bodyZh: string): Promise<Result<true>> {
  const session = await getSession();
  if (!session) return { data: null, error: "Unauthorized" };
  if (!canManageProfiles(session.role)) return { data: null, error: "Forbidden" };
  const key = normalizePath(path);
  if (!key) return { data: null, error: "Not found" };

  const en = bodyEn.trim();
  const zh = bodyZh.trim();
  if (en.length > MAX_BODY || zh.length > MAX_BODY) {
    return { data: null, error: (await getT())("errors.pageGuideTooLong", { max: MAX_BODY }) };
  }

  const db = createServiceClient();
  const { error } =
    !en && !zh
      ? await db.from("page_guides").delete().eq("path", key)
      : await db.from("page_guides").upsert({
          path: key,
          body_en: en,
          body_zh: zh,
          updated_at: new Date().toISOString(),
          updated_by: session.username,
        });
  if (error) return { data: null, error: error.message };
  return { data: true, error: null };
}
