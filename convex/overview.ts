import { query, mutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { requireAdmin } from "./lib/requireAdmin";
import { sameContent } from "./lib/sameContent";

type State = "live" | "changed" | "never";

function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

// Single sections: never published, changed, or up to date
function singleState(
  doc: { draft: unknown; published?: unknown } | null
): State {
  if (!doc || doc.published === undefined) return "never";
  return sameContent(doc.draft, doc.published) ? "live" : "changed";
}

// A list row has changed if it was deleted in the draft but is still live,
// or it's new, or its draft differs from its live copy
type Row = { deletedInDraft: boolean; draft: unknown; published?: unknown };

function rowChanged(row: Row) {
  if (row.deletedInDraft) return row.published !== undefined;
  return row.published === undefined || !sameContent(row.draft, row.published);
}

function listState(rows: Row[]): State {
  return rows.some(rowChanged) ? "changed" : "live";
}

// Delete a file that only the draft uses (the live site must keep its own)
async function dropFile(
  ctx: MutationCtx,
  draftFile: Id<"_storage"> | undefined,
  liveFile: Id<"_storage"> | undefined
) {
  if (draftFile && draftFile !== liveFile) {
    await ctx.storage.delete(draftFile);
  }
}

export const sections = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const hero = await ctx.db.query("hero").first();
    const about = await ctx.db.query("about").first();
    const contact = await ctx.db.query("contact").first();
    const projects = await ctx.db.query("projects").withIndex("by_order").collect();
    const skills = await ctx.db.query("skills").withIndex("by_order").collect();
    const experience = await ctx.db.query("experience").withIndex("by_order").collect();
    const credentials = await ctx.db.query("credentials").withIndex("by_order").collect();

    // Count only items that aren't marked as deleted in the draft
    const projectCount = projects.filter((r) => !r.deletedInDraft).length;
    const skillRows = skills.filter((r) => !r.deletedInDraft);
    const groups = new Set(skillRows.map((r) => r.draft.category)).size;
    const jobCount = experience.filter((r) => !r.deletedInDraft).length;
    const credRows = credentials.filter((r) => !r.deletedInDraft);
    const educationCount = credRows.filter((r) => r.draft.type === "education").length;
    const certCount = credRows.length - educationCount;

    return [
      { slug: "hero", label: "Hero", state: singleState(hero), detail: "Headline, intro and stats" },
      { slug: "about", label: "About", state: singleState(about), detail: plural(about?.draft.paragraphs.length ?? 0, "paragraph") },
      { slug: "work", label: "Work", state: listState(projects), detail: plural(projectCount, "project") },
      { slug: "toolkit", label: "Toolkit", state: listState(skills), detail: `${plural(skillRows.length, "skill")} in ${plural(groups, "group")}` },
      { slug: "experience", label: "Experience", state: listState(experience), detail: plural(jobCount, "role") },
      { slug: "credentials", label: "Credentials", state: listState(credentials), detail: `${educationCount} education, ${plural(certCount, "certification")}` },
      { slug: "contact", label: "Contact", state: singleState(contact), detail: `Email and ${plural(contact?.draft.socialLinks.length ?? 0, "link")}` },
    ];
  },
});

// Publish every section at once
export const publishAll = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const hero = await ctx.db.query("hero").first();
    if (hero) await ctx.db.patch(hero._id, { published: hero.draft });

    const about = await ctx.db.query("about").first();
    if (about) await ctx.db.patch(about._id, { published: about.draft });

    const contact = await ctx.db.query("contact").first();
    if (contact) await ctx.db.patch(contact._id, { published: contact.draft });

    // List items: "deleted in draft" means remove it for real on publish
    for (const row of await ctx.db.query("projects").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
    for (const row of await ctx.db.query("skills").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
    for (const row of await ctx.db.query("experience").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
    for (const row of await ctx.db.query("credentials").collect()) {
      if (row.deletedInDraft) await ctx.db.delete(row._id);
      else await ctx.db.patch(row._id, { published: row.draft });
    }
  },
});

// Throw away every unpublished change: each draft goes back to its live copy
export const discardAll = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    // Single sections: put the live copy back as the draft
    const hero = await ctx.db.query("hero").first();
    if (hero?.published) {
      await dropFile(ctx, hero.draft.cvId, hero.published.cvId);
      await ctx.db.patch(hero._id, { draft: hero.published });
    }

    const about = await ctx.db.query("about").first();
    if (about?.published) {
      await dropFile(ctx, about.draft.photoId, about.published.photoId);
      await ctx.db.patch(about._id, { draft: about.published });
    }

    const contact = await ctx.db.query("contact").first();
    if (contact?.published) {
      await ctx.db.patch(contact._id, { draft: contact.published });
    }

    // Lists: never-published rows are removed, the others go back to live
    for (const row of await ctx.db.query("projects").collect()) {
      if (row.published === undefined) {
        await dropFile(ctx, row.draft.imageId, undefined);
        await ctx.db.delete(row._id);
      } else {
        await dropFile(ctx, row.draft.imageId, row.published.imageId);
        await ctx.db.patch(row._id, {
          deletedInDraft: false,
          draft: row.published,
        });
      }
    }

    for (const row of await ctx.db.query("experience").collect()) {
      if (row.published === undefined) {
        await dropFile(ctx, row.draft.logoId, undefined);
        await ctx.db.delete(row._id);
      } else {
        await dropFile(ctx, row.draft.logoId, row.published.logoId);
        await ctx.db.patch(row._id, {
          deletedInDraft: false,
          draft: row.published,
        });
      }
    }

    for (const row of await ctx.db.query("skills").collect()) {
      if (row.published === undefined) {
        await ctx.db.delete(row._id);
      } else {
        await ctx.db.patch(row._id, {
          deletedInDraft: false,
          draft: row.published,
        });
      }
    }

    for (const row of await ctx.db.query("credentials").collect()) {
      if (row.published === undefined) {
        await ctx.db.delete(row._id);
      } else {
        await ctx.db.patch(row._id, {
          deletedInDraft: false,
          draft: row.published,
        });
      }
    }
  },
});