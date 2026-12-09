import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const heroContent = v.object({
  name: v.string(),
  headline: v.string(),
});

export default defineSchema({
  hero: defineTable({
    draft: heroContent,
    published: v.optional(heroContent),
  }),
});