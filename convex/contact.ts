import { query } from "./_generated/server";

export const getPublished = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("contact").first();
    return doc?.published ?? null;
  }
});