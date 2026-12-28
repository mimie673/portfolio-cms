import type { MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

const KINDS = {
  image: {
    types: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: 5 * 1024 * 1024,
    message: "Use a JPG, PNG or WebP image under 5 MB.",
  },
  pdf: {
    types: ["application/pdf"],
    maxBytes: 5 * 1024 * 1024,
    message: "Use a PDF under 5 MB.",
  },
} as const;

// Returns null if the file is fine, or a message if it was rejected.
// It RETURNS the message instead of throwing: if a mutation throws, Convex
// undoes everything it did, including deleting the bad file.
export async function rejectBadUpload(
  ctx: MutationCtx,
  storageId: Id<"_storage">,
  kind: keyof typeof KINDS
): Promise<string | null> {
  const rule = KINDS[kind];
  const meta = await ctx.db.system.get("_storage", storageId);

  if (!meta) return "The upload wasn't found. Please try again.";

  const typeOk = rule.types.some((t) => t === meta.contentType);
  if (!typeOk || meta.size > rule.maxBytes) {
    await ctx.storage.delete(storageId); // don't keep rejected files
    return rule.message;
  }
  return null;
}