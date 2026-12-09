// convex/credentials.ts
import { query } from "./_generated/server";

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("credentials").withIndex("by_order").collect();
    return rows.flatMap((row) =>
      row.published ? [{ _id: row._id, ...row.published }] : []
    );
  },
});