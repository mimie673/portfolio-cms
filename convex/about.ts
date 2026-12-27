// import { query } from "./_generated/server";

// export const getPublished = query({
//   args: {},
//   handler: async (ctx) => {
//     const doc = await ctx.db.query("about").first();
//     if (!doc?.published) return null;

//     const { paragraphs, photoId } = doc.published;
//     const photoUrl = photoId ? await ctx.storage.getUrl(photoId) : null;

//     return { paragraphs, photoUrl };
//   },
// });
import { query, mutation } from "./_generated/server";
import { ConvexError } from "convex/values";
import { aboutEditable } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { sameContent } from "./lib/sameContent";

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
    return {
      draft: doc?.draft ?? null,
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

export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("about").first();
    if (!existing) throw new ConvexError("Nothing to publish yet.");
    await ctx.db.patch(existing._id, { published: existing.draft });
  },
});