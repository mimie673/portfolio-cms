import { query } from "./_generated/server";

export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("projects")
      .withIndex("by_order")
      .collect();

    const published = rows.flatMap((row) =>
      row.published ? [{ _id: row._id, ...row.published }] : []
    );

    return await Promise.all(
      published.map(async ({ imageId, ...project }) => ({
        ...project,
        imageUrl: imageId ? await ctx.storage.getUrl(imageId) : null,
      }))
    );
  },
});