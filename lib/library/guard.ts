import "server-only";
import { isLibraryApply } from "@/lib/library/context";
import { getT } from "@/lib/i18n/server";

/**
 * First line of every page action that applies an uploaded file. File imports go through the
 * Central Library (review, approval, backup), so outside its apply context these refuse with a
 * translated "submit it through the Central Library" message. Previews are not gated.
 */
export async function requireLibraryApply(): Promise<string | null> {
  if (isLibraryApply()) return null;
  return (await getT())("errors.useLibrary");
}
