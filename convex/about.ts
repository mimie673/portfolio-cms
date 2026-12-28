import { query, mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { aboutEditable } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { sameContent } from "./lib/sameContent";
import { rejectBadUpload } from "./lib/uploads";

// PUBLIC
export const getPublished = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("about").first();
    if (!doc?.published) return null;

    const { paragraphs, photoId } = doc.published;
    const photoUrl = photoId ? await ctx.storage.getUrl(photoId) : null;

    return { paragraphs, photoUrl };
  },
});

// ADMIN
export const getDraft = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const doc = await ctx.db.query("about").first();
    const photoId = doc?.draft.photoId;

    return {
      draft: doc?.draft ?? null,
      photoUrl: photoId ? await ctx.storage.getUrl(photoId) : null,
      published: doc?.published !== undefined,
      hasChanges: doc
        ? doc.published === undefined || !sameContent(doc.draft, doc.published)
        : false,
    };
  },
});

export const saveDraft = mutation({
  args: { content: aboutEditable },
  handler: async (ctx, { content }) => {
    await requireAdmin(ctx);

    const paragraphs = content.paragraphs.map((p) => p.trim()).filter(Boolean);

    if (paragraphs.length === 0) {
      throw new ConvexError("Write at least one paragraph.");
    }
    if (paragraphs.length > 8) {
      throw new ConvexError("Use at most 8 paragraphs.");
    }
    if (paragraphs.some((p) => p.length > 2000)) {
      throw new ConvexError("Each paragraph can be at most 2000 characters.");
    }

    const existing = await ctx.db.query("about").first();
    if (existing) {
      // Spread the old draft first so the photo survives
      await ctx.db.patch(existing._id, { draft: { ...existing.draft, paragraphs } });
    } else {
      await ctx.db.insert("about", { draft: { paragraphs } });
    }
  },
});

// ADMIN: attach a photo to the draft (null removes it)
export const setPhoto = mutation({
  args: { storageId: v.union(v.id("_storage"), v.null()) },
  handler: async (ctx, { storageId }) => {
    await requireAdmin(ctx);

    if (storageId) {
      const problem = await rejectBadUpload(ctx, storageId, "image");
      if (problem) return { ok: false as const, error: problem };
    }

    const existing = await ctx.db.query("about").first();

    if (!existing) {
      if (storageId) {
        await ctx.db.insert("about", {
          draft: { paragraphs: [], photoId: storageId },
        });
      }
      return { ok: true as const };
    }

    const { photoId: oldId, ...rest } = existing.draft;
    await ctx.db.patch(existing._id, {
      draft: storageId ? { ...rest, photoId: storageId } : rest,
    });

    // Delete the old file, unless the live site is still showing it
    if (oldId && oldId !== existing.published?.photoId && oldId !== storageId) {
      await ctx.storage.delete(oldId);
    }

    return { ok: true as const };
  },
});

export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("about").first();
    if (!existing) throw new ConvexError("Nothing to publish yet.");
    await ctx.db.patch(existing._id, { published: existing.draft });
  },
});