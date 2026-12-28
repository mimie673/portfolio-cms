import { query, mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { projectEditable } from "./validators";
import { requireAdmin } from "./lib/requireAdmin";
import { rowChanged } from "./lib/listHelpers";
import { rejectBadUpload } from "./lib/uploads";

const WEB_ADDRESS = /^https?:\/\/\S+$/i;

// PUBLIC: the website reads published rows, in order, with image URLs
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

// ADMIN: the editor reads the draft list (rows marked deleted are hidden)
export const listDraft = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const rows = await ctx.db
      .query("projects")
      .withIndex("by_order")
      .collect();

    const items = await Promise.all(
      rows
        .filter((r) => !r.deletedInDraft)
        .map(async (r) => ({
          id: r._id,
          title: r.draft.title,
          blurb: r.draft.blurb,
          tag: r.draft.tag,
          techStack: r.draft.techStack,
          imageAlt: r.draft.imageAlt,
          liveUrl: r.draft.liveUrl,
          imageUrl: r.draft.imageId
            ? await ctx.storage.getUrl(r.draft.imageId)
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
        id: v.optional(v.id("projects")), // missing = a brand-new project
        content: projectEditable,
      })
    ),
  },
  handler: async (ctx, { items }) => {
    await requireAdmin(ctx);

    if (items.length > 12) {
      throw new ConvexError("Use at most 12 projects.");
    }

    const cleaned = items.map((item) => {
      const c = item.content;
      return {
        id: item.id,
        content: {
          title: c.title.trim(),
          blurb: c.blurb.trim(),
          tag: c.tag?.trim() || undefined,
          // trim, drop empties and duplicates
          techStack: [
            ...new Set(c.techStack.map((t) => t.trim()).filter(Boolean)),
          ],
          imageAlt: c.imageAlt?.trim() || undefined,
          liveUrl: c.liveUrl?.trim() || undefined,
        },
      };
    });

    // Rules the validators can't express
    for (const { content } of cleaned) {
      if (!content.title || !content.blurb) {
        throw new ConvexError("Every project needs a title and a description.");
      }
      if (content.title.length > 80) {
        throw new ConvexError("Titles can be at most 80 characters.");
      }
      if (content.blurb.length > 400) {
        throw new ConvexError("Descriptions can be at most 400 characters.");
      }
      if (content.tag && content.tag.length > 40) {
        throw new ConvexError("Tags can be at most 40 characters.");
      }
      if (content.techStack.length > 12) {
        throw new ConvexError("Use at most 12 technologies per project.");
      }
      if (content.techStack.some((t) => t.length > 30)) {
        throw new ConvexError("Each technology can be at most 30 characters.");
      }
      if (content.imageAlt && content.imageAlt.length > 200) {
        throw new ConvexError("Image descriptions can be at most 200 characters.");
      }
      // Only http(s) links: a "javascript:" address in an href could run code
      if (content.liveUrl && !WEB_ADDRESS.test(content.liveUrl)) {
        throw new ConvexError("The live link must start with https://");
      }
    }

    const existing = await ctx.db.query("projects").collect();
    const byId = new Map(existing.map((row) => [row._id, row]));
    const keep = new Set<Id<"projects">>();
    for (const item of cleaned) if (item.id) keep.add(item.id);

    // Insert new rows and update existing ones; list position becomes the order
    const ids: Id<"projects">[] = [];
    for (const [index, item] of cleaned.entries()) {
      if (item.id) {
        await ctx.db.patch(item.id, {
          order: index,
          deletedInDraft: false,
          // Old draft first, so the screenshot (not in the form) survives
          draft: { ...byId.get(item.id)?.draft, ...item.content },
        });
        ids.push(item.id);
      } else {
        ids.push(
          await ctx.db.insert("projects", {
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

// ADMIN: attach a screenshot to one project's draft (null removes it)
export const setImage = mutation({
  args: {
    id: v.id("projects"),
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
      return { ok: false as const, error: "That project no longer exists." };
    }

    const { imageId: oldId, ...rest } = row.draft;
    await ctx.db.patch(id, {
      draft: storageId ? { ...rest, imageId: storageId } : rest,
    });

    // Delete the old file, unless the live site is still showing it
    if (oldId && oldId !== row.published?.imageId && oldId !== storageId) {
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

    for (const row of await ctx.db.query("projects").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
  },
});