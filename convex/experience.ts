import { query, mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { experienceEditable } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { rowChanged } from "./lib/listHelpers";
import { rejectBadUpload } from "./lib/uploads";

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/; // 2024-01 ... 2024-12

// PUBLIC: the website reads published rows, in order, with logo URLs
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

// ADMIN: the editor reads the draft list (rows marked deleted are hidden)
export const listDraft = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const rows = await ctx.db
      .query("experience")
      .withIndex("by_order")
      .collect();

    const items = await Promise.all(
      rows
        .filter((r) => !r.deletedInDraft)
        .map(async (r) => ({
          id: r._id,
          role: r.draft.role,
          company: r.draft.company,
          startDate: r.draft.startDate,
          endDate: r.draft.endDate,
          description: r.draft.description,
          logoUrl: r.draft.logoId
            ? await ctx.storage.getUrl(r.draft.logoId)
            : null,
        }))
    );

    return {
      items,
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
        id: v.optional(v.id("experience")), // missing = a brand-new role
        content: experienceEditable,
      })
    ),
  },
  handler: async (ctx, { items }) => {
    await requireAdmin(ctx);

    if (items.length > 20) {
      throw new ConvexError("Use at most 20 roles.");
    }

    const cleaned = items.map((item) => {
      const endDate = item.content.endDate?.trim();
      return {
        id: item.id,
        content: {
          role: item.content.role.trim(),
          company: item.content.company.trim(),
          startDate: item.content.startDate.trim(),
          description: item.content.description.trim(),
          endDate: endDate || undefined, // empty = still working there
        },
      };
    });

    // Rules the validators can't express
    for (const { content } of cleaned) {
      if (!content.role || !content.company) {
        throw new ConvexError("Every role needs a job title and a company.");
      }
      if (!MONTH.test(content.startDate)) {
        throw new ConvexError("Choose a start month for every role.");
      }
      if (content.endDate !== undefined && !MONTH.test(content.endDate)) {
        throw new ConvexError("The end date must be a month.");
      }
      // "YYYY-MM" text sorts correctly, so a plain comparison works
      if (content.endDate && content.endDate < content.startDate) {
        throw new ConvexError("A role can't end before it starts.");
      }
      if (content.role.length > 100 || content.company.length > 100) {
        throw new ConvexError("Titles and companies can be at most 100 characters.");
      }
      if (content.description.length > 1000) {
        throw new ConvexError("Descriptions can be at most 1000 characters.");
      }
    }

    const existing = await ctx.db.query("experience").collect();
    const byId = new Map(existing.map((row) => [row._id, row]));
    const keep = new Set<Id<"experience">>();
    for (const item of cleaned) if (item.id) keep.add(item.id);

    // Insert new rows and update existing ones; list position becomes the order
    const ids: Id<"experience">[] = [];
    for (const [index, item] of cleaned.entries()) {
      if (item.id) {
        await ctx.db.patch(item.id, {
          order: index,
          deletedInDraft: false,
          // Old draft first, so the logo (not in the form) survives
          draft: { ...byId.get(item.id)?.draft, ...item.content },
        });
        ids.push(item.id);
      } else {
        ids.push(
          await ctx.db.insert("experience", {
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
// ADMIN: attach a logo to one role's draft (null removes it)
export const setLogo = mutation({
  args: {
    id: v.id("experience"),
    storageId: v.union(v.id("_storage"), v.null()),
  },
  handler: async (ctx, { id, storageId }) => {
    await requireAdmin(ctx);

    if (storageId) {
      const problem = await rejectBadUpload(ctx, storageId, "image");
      if (problem) return { ok: false as const, error: problem };
    }

    const row = await ctx.db.get(id);
    if (!row || row.deletedInDraft) {
      if (storageId) await ctx.storage.delete(storageId);
      return { ok: false as const, error: "That role no longer exists." };
    }

    const { logoId: oldId, ...rest } = row.draft;
    await ctx.db.patch(id, {
      draft: storageId ? { ...rest, logoId: storageId } : rest,
    });

    if (oldId && oldId !== row.published?.logoId && oldId !== storageId) {
      await ctx.storage.delete(oldId);
    }

    return { ok: true as const };
  },
});
// ADMIN: make the draft live
export const publish = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    for (const row of await ctx.db.query("experience").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
  },
});