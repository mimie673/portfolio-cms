import { query, mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { heroEditable } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { sameContent } from "./lib/sameContent";
import { rejectBadUpload } from "./lib/uploads";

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
    const cvId = doc?.draft.cvId;

    return {
      draft: doc?.draft ?? null,
      cvUrl: cvId ? await ctx.storage.getUrl(cvId) : null,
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

// ADMIN: attach a CV to the draft (null removes it)
export const setCv = mutation({
  args: { storageId: v.union(v.id("_storage"), v.null()) },
  handler: async (ctx, { storageId }) => {
    await requireAdmin(ctx);

    if (storageId) {
      const problem = await rejectBadUpload(ctx, storageId, "pdf");
      if (problem) return { ok: false as const, error: problem };
    }

    const existing = await ctx.db.query("hero").first();
    if (!existing) {
      // A hero needs a name and headline first, so there's nothing to attach to
      if (storageId) await ctx.storage.delete(storageId);
      return {
        ok: false as const,
        error: "Save your name and headline first, then add a CV.",
      };
    }

    const { cvId: oldId, ...rest } = existing.draft;
    await ctx.db.patch(existing._id, {
      draft: storageId ? { ...rest, cvId: storageId } : rest,
    });

    // Delete the old file, unless the live site is still using it
    if (oldId && oldId !== existing.published?.cvId && oldId !== storageId) {
      await ctx.storage.delete(oldId);
    }

    return { ok: true as const };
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