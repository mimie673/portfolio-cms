import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import { 
    heroContent,
    aboutContent,
    projectsContent,
    skillsContent,
    experienceContent,
    credentialsContent,
    contactContent
 } from "./validators";

export default defineSchema({
  users: defineTable({}),
  hero: defineTable({
    draft: heroContent,
    published: v.optional(heroContent),
  }),
    about: defineTable({
    draft: aboutContent,
    published: v.optional(aboutContent),
  }),
    projects: defineTable({
    draft: projectsContent,
    published: v.optional(projectsContent),
    deletedInDraft: v.boolean(),
    order: v.number(),
  }).index("by_order", ["order"]),
    skills: defineTable({
    draft: skillsContent,
    published: v.optional(skillsContent),
    deletedInDraft: v.boolean(),
    order: v.number(),
  }).index("by_order", ["order"]),
    experience: defineTable({
    draft: experienceContent,
    published: v.optional(experienceContent),
    deletedInDraft: v.boolean(),
    order: v.number(),
  }).index("by_order", ["order"]),
    credentials: defineTable({
    draft: credentialsContent,
    published: v.optional(credentialsContent),
    deletedInDraft: v.boolean(),
    
    order: v.number(),
  }).index("by_order", ["order"]),
    contact: defineTable({
    draft: contactContent,
    published: v.optional(contactContent),
  }),

});