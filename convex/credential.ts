// import { query } from "./_generated/server";

// export const listPublished = query({
//   args: {},
//   handler: async (ctx) => {
//     const rows = await ctx.db
//       .query("credentials")
//       .withIndex("by_order")
//       .collect();

//     return rows.flatMap((row) =>
//       row.published ? [{ _id: row._id, ...row.published }] : []
//     );
//   },
// });
import { query, mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { credentialsContent } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { rowChanged } from "./lib/listHelpers";

// PUBLIC: the website reads published rows, in order
export const listPublished = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("credentials")
      .withIndex("by_order")
      .collect();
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

    const rows = await ctx.db
      .query("credentials")
      .withIndex("by_order")
      .collect();
    return {
      items: rows
        .filter((r) => !r.deletedInDraft)
        .map((r) => ({
          id: r._id,
          type: r.draft.type,
          title: r.draft.title,
          institution: r.draft.institution,
          year: r.draft.year,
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
        id: v.optional(v.id("credentials")), // missing = a brand-new credential
        content: credentialsContent,
      })
    ),
  },
  handler: async (ctx, { items }) => {
    await requireAdmin(ctx);

    if (items.length > 30) {
      throw new ConvexError("Use at most 30 credentials.");
    }

    const cleaned = items.map((item) => {
      const year = item.content.year?.trim();
      return {
        id: item.id,
        content: {
          type: item.content.type,
          title: item.content.title.trim(),
          institution: item.content.institution.trim(),
          // leave the field out entirely when it's empty
          ...(year ? { year } : {}),
        },
      };
    });

    for (const { content } of cleaned) {
      if (!content.title || !content.institution) {
        throw new ConvexError("Every credential needs a title and an institution.");
      }
      if (content.title.length > 120 || content.institution.length > 120) {
        throw new ConvexError("Titles and institutions can be at most 120 characters.");
      }
      if (content.year && content.year.length > 20) {
        throw new ConvexError("The year can be at most 20 characters.");
      }
    }

    const existing = await ctx.db.query("credentials").collect();
    const keep = new Set<Id<"credentials">>();
    for (const item of cleaned) if (item.id) keep.add(item.id);

    // Insert new rows and update existing ones; list position becomes the order
    const ids: Id<"credentials">[] = [];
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
          await ctx.db.insert("credentials", {
            order: index,
            deletedInDraft: false,
            draft: item.content,
          })
        );
      }
    }

    // Rows that are no longer in the list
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

    return ids;
  },
});

// ADMIN: make the draft live
export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    for (const row of await ctx.db.query("credentials").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
  },
});