import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";

/**
 * The Central Library runs each page's own import actions (preview, apply) and export builders on
 * someone else's behalf: an approver who may not have edit access to the page, or an uploader
 * previewing a page they can't edit. Rather than duplicate eight import flows, those calls run
 * inside this request-scoped context:
 *
 *  - getSession() returns { username, role: "admin" } for the context's username, so page checks
 *    pass and `updated_by` columns record the person doing it;
 *  - getMyPermissions() returns full access;
 *  - the page's file-apply actions only run when `purpose` is "apply" (requireLibraryApply), so
 *    a file import can't skip approval by calling the page action from the browser.
 *
 * Only server code can enter it (runInLibraryContext is in a plain server-only module, never a
 * "use server" file), and lib/actions/library.ts does so only after its own department and
 * approver checks.
 */
export interface LibraryContext {
  username: string;
  purpose: "preview" | "apply" | "snapshot";
  requestId: string | null;
}

const store = new AsyncLocalStorage<LibraryContext>();

export function runInLibraryContext<T>(ctx: LibraryContext, fn: () => Promise<T>): Promise<T> {
  return store.run(ctx, fn);
}

export function getLibraryContext(): LibraryContext | null {
  return store.getStore() ?? null;
}

/** True only while the Library is applying an approved upload. */
export function isLibraryApply(): boolean {
  return store.getStore()?.purpose === "apply";
}
