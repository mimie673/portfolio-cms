import { query, mutation } from "./_generated/server";
import { ConvexError } from "convex/values";
import { heroEditable } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { sameContent } from "./lib/sameContent";

// PUBLIC: the website reads only the published copy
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

// ADMIN: the editor reads the draft, plus where it stands against the live copy
export const getDraft = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const doc = await ctx.db.query("hero").first();
    return {
      draft: doc?.draft ?? null,
      published: doc?.published !== undefined,
      hasChanges: doc
        ? doc.published === undefined || !sameContent(doc.draft, doc.published)
        : false,
    };
  },
});

// ADMIN: save edits privately (the live site doesn't change)
export const saveDraft = mutation({
  args: { content: heroEditable },
  handler: async (ctx, { content }) => {
    await requireAdmin(ctx);

    const clean = {
      name: content.name.trim(),
      headline: content.headline.trim(),
      intro: content.intro.trim(),
      stats: content.stats.map((s) => ({
        label: s.label.trim(),
        value: s.value.trim(),
      })),
    };

    // Validators check the SHAPE of the data. These check the RULES.
    if (!clean.name || !clean.headline) {
      throw new ConvexError("Name and headline can't be empty.");
    }
    if (clean.stats.length > 6) {
      throw new ConvexError("Use at most 6 stats.");
    }
    if (clean.stats.some((s) => !s.label || !s.value)) {
      throw new ConvexError("Every stat needs both a number and a label.");
    }

    const existing = await ctx.db.query("hero").first();
    if (existing) {
      // Spread the old draft first so fields the form doesn't edit (cvId) survive
      await ctx.db.patch(existing._id, { draft: { ...existing.draft, ...clean } });
    } else {
      await ctx.db.insert("hero", { draft: clean });
    }
  },
});

// ADMIN: copy the draft over the live copy
export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const existing = await ctx.db.query("hero").first();
    if (!existing) throw new ConvexError("Nothing to publish yet.");
    await ctx.db.patch(existing._id, { published: existing.draft });
  },
});