"use client";

import { createClient } from "@/lib/supabase/client";
import { startLibraryUpload, type StartUploadInput } from "@/lib/actions/library";

/**
 * Sends a file straight from the browser to the private "library" bucket, through a signed
 * upload URL the server only issues after its department, type and size checks. Going direct
 * avoids Vercel's ~4.5 MB request limit, which large PowerPoint decks would hit.
 */
export async function uploadToLibrary(
  input: Omit<StartUploadInput, "fileName" | "size">,
  file: File
): Promise<{ path: string | null; error: string | null }> {
  const { data, error } = await startLibraryUpload({ ...input, fileName: file.name, size: file.size });
  if (!data) return { path: null, error };
  const { error: upError } = await createClient()
    .storage.from("library")
    .uploadToSignedUrl(data.path, data.token, file, { contentType: file.type || undefined });
  if (upError) return { path: null, error: upError.message };
  return { path: data.path, error: null };
}
