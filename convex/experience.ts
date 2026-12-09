import { query } from "./_generated/server";

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("experience")
      .withIndex("by_order")
      .collect();

    const published = rows.flatMap((row) =>
      row.published ? [{ _id: row._id, ...row.published }] : []
    );

    return await Promise.all(
      published.map(async ({ logoId, ...job }) => ({
        ...job,
        logoUrl: logoId ? await ctx.storage.getUrl(logoId) : null,
      }))
    );
  },
});