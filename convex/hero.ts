// import { query, mutation } from "./_generated/server";
// import { heroContent } from "./validators";

// export const getPublished = query({
//   args: {},
//   handler: async (ctx) => {
//     const doc = await ctx.db.query("hero").first();
//     if (!doc?.published) return null;

//     const { cvId, ...rest } = doc.published;
//     const cvUrl = cvId ? await ctx.storage.getUrl(cvId) : null;

//     return { ...rest, cvUrl };
//   },
// });

// export const saveDraft = mutation({
//   args: { content: heroContent },
//   handler: async (ctx, { content }) => {
//     const existing = await ctx.db.query("hero").first();
//     if (existing) {
//       await ctx.db.patch(existing._id, { draft: content });
//     } else {
//       await ctx.db.insert("hero", { draft: content });
//     }
//   },
// });

// export const publish = mutation({
//   args: {},
//   handler: async (ctx) => {
//     const existing = await ctx.db.query("hero").first();
//     if (!existing) throw new Error("Nothing to publish yet");
//     await ctx.db.patch(existing._id, { published: existing.draft });
//   },
// });
import { query, mutation } from "./_generated/server";
import { heroContent } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";

export const getPublished = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("hero").first();
    if (!doc?.published) return null;

    const { cvId, ...rest } = doc.published;
    const cvUrl = cvId ? await ctx.storage.getUrl(cvId) : null;

    return { ...rest, cvUrl };
  },
});

export const saveDraft = mutation({
  args: { content: heroContent },
  handler: async (ctx, { content }) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("hero").first();
    if (existing) {
      await ctx.db.patch(existing._id, { draft: content });
    } else {
      await ctx.db.insert("hero", { draft: content });
    }
  },
});

export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("hero").first();
    if (!existing) throw new Error("Nothing to publish yet");
    await ctx.db.patch(existing._id, { published: existing.draft });
  },
});