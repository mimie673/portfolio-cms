import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getPublished = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("hero").first();
    return doc?.published ?? null;
  },
});

export const saveDraft = mutation({
  args: { name: v.string(), headline: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("hero").first();
    if (existing) {
      await ctx.db.patch(existing._id, { draft: args });
    } else {
      await ctx.db.insert("hero", { draft: args });
    }
  },
});

export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("hero").first();
    if (!existing) throw new Error("Nothing to publish yet");
    await ctx.db.patch(existing._id, { published: existing.draft });
  },
});