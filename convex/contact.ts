// import { query } from "./_generated/server";

// export const getPublished = query({
//   args: {},
//   handler: async (ctx) => {
//     const doc = await ctx.db.query("contact").first();
//     return doc?.published ?? null;
//   }
// });
import { query, mutation } from "./_generated/server";
import { ConvexError } from "convex/values";
import { contactEditable } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { sameContent } from "./lib/sameContent";

// PUBLIC
export const getPublished = query({
  args: {},
  handler: async (ctx) => {
    const doc = await ctx.db.query("contact").first();
    return doc?.published ?? null;
  },
});

// ADMIN
export const getDraft = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const doc = await ctx.db.query("contact").first();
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
  args: { content: contactEditable },
  handler: async (ctx, { content }) => {
    await requireAdmin(ctx);

    const email = content.email.trim();
    const heading = content.heading?.trim() || undefined;
    const blurb = content.blurb?.trim() || undefined;
    const socialLinks = content.socialLinks.map((s) => ({
      platform: s.platform.trim(),
      url: s.url.trim(),
    }));

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      throw new ConvexError("Enter a valid email address.");
    }
    if (socialLinks.length > 8) {
      throw new ConvexError("Use at most 8 links.");
    }
    // Only http(s) links: a "javascript:" link in an href could run code
    if (socialLinks.some((s) => !s.platform || !/^https?:\/\//i.test(s.url))) {
      throw new ConvexError(
        "Each link needs a name and an address starting with https://"
      );
    }

    const existing = await ctx.db.query("contact").first();
    // A field set to undefined is simply left out, so clearing the heading removes it
    const draft = { ...(existing?.draft ?? {}), email, heading, blurb, socialLinks };

    if (existing) {
      await ctx.db.patch(existing._id, { draft });
    } else {
      await ctx.db.insert("contact", { draft });
    }
  },
});

export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("contact").first();
    if (!existing) throw new ConvexError("Nothing to publish yet.");
    await ctx.db.patch(existing._id, { published: existing.draft });
  },
});