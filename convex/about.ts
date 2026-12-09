import { query } from "./_generated/server";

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