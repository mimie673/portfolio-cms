// // convex/skills.ts
// import { query } from "./_generated/server";

// export const listPublished = query({
//   args: {},
//   handler: async (ctx) => {
//     const rows = await ctx.db.query("skills").withIndex("by_order").collect();
//     return rows.flatMap((row) =>
//       row.published ? [{ _id: row._id, ...row.published }] : []
//     );
//   },
// });
import { query, mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { skillsContent } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { rowChanged } from "./lib/listHelpers";

// PUBLIC: the website reads published rows, in order
export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("skills").withIndex("by_order").collect();
    return rows.flatMap((row) =>
      row.published ? [{ _id: row._id, ...row.published }] : []
    );
  },
});

// ADMIN: the editor reads the draft list (rows marked deleted are hidden)
export const listDraft = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const rows = await ctx.db.query("skills").withIndex("by_order").collect();
    return {
      items: rows
        .filter((r) => !r.deletedInDraft)
        .map((r) => ({
          id: r._id,
          name: r.draft.name,
          category: r.draft.category,
        })),
      published: rows.some((r) => r.published !== undefined),
      hasChanges: rows.some(rowChanged),
    };
  },
});

// ADMIN: save the whole list at once
export const saveList = mutation({
  args: {
    items: v.array(
      v.object({
        id: v.optional(v.id("skills")), // missing = a brand-new skill
        content: skillsContent,
      })
    ),
  },
  handler: async (ctx, { items }) => {
    await requireAdmin(ctx);

    // Rules the validators can't express
    if (items.length > 40) {
      throw new ConvexError("Use at most 40 skills.");
    }
    const cleaned = items.map((item) => ({
      id: item.id,
      content: {
        name: item.content.name.trim(),
        category: item.content.category.trim(),
      },
    }));
    for (const { content } of cleaned) {
      if (!content.name || !content.category) {
        throw new ConvexError("Every skill needs a name and a group.");
      }
      if (content.name.length > 60 || content.category.length > 60) {
        throw new ConvexError("Names and groups can be at most 60 characters.");
      }
    }

    const existing = await ctx.db.query("skills").collect();
    const keep = new Set<Id<"skills">>();
    for (const item of cleaned) if (item.id) keep.add(item.id);

    // 1. Insert new rows and update existing ones, using the list position as the order
    const ids: Id<"skills">[] = [];
    for (const [index, item] of cleaned.entries()) {
      if (item.id) {
        await ctx.db.patch(item.id, {
          order: index,
          deletedInDraft: false,
          draft: item.content,
        });
        ids.push(item.id);
      } else {
        ids.push(
          await ctx.db.insert("skills", {
            order: index,
            deletedInDraft: false,
            draft: item.content,
          })
        );
      }
    }

    // 2. Rows that are no longer in the list
    let tail = cleaned.length;
    for (const row of existing) {
      if (keep.has(row._id)) continue;
      if (row.published === undefined) {
        await ctx.db.delete(row._id); // never went live: just remove it
      } else {
        // Live: hide it from the editor, but keep it online until you publish
        await ctx.db.patch(row._id, { deletedInDraft: true, order: tail++ });
      }
    }

    return ids; // the editor needs the ids of new rows, or the next save would duplicate them
  },
});

// ADMIN: make the draft live
export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    for (const row of await ctx.db.query("skills").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
  },
});