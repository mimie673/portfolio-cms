import { v } from "convex/values";

export const heroContent = v.object({
  name: v.string(),
  headline: v.string(),
  intro:v.string(),
  stats: v.array(v.object({
    label: v.string(),
    value: v.string(),
  })),
  cvId: v.optional(v.id("_storage")),
});

export const aboutContent= v.object({
  paragraphs: v.array(v.string()),
  photoId: v.optional(v.id("_storage")),
});

export const projectsContent = v.object({
  title: v.string(),
  blurb: v.string(),
  tag: v.optional(v.string()),
  techStack: v.array(v.string()),
  imageId: v.optional(v.id("_storage")),
  imageAlt: v.optional(v.string()),
  liveUrl: v.optional(v.string()),
});

export const skillsContent = v.object({
    name: v.string(),
    category: v.string(),
  });

  export const experienceContent = v.object({
    role: v.string(),
    company: v.string(),
    startDate: v.string(),
    endDate: v.optional(v.string()),
    description: v.string(),
    logoId: v.optional(v.id("_storage")),
  });

  export const credentialsContent = v.object({
     type: v.union(v.literal("education"), v.literal("certification")),
    title: v.string(),
    institution: v.string(),
    year: v.optional(v.string()),
  });

  export const contactContent = v.object({
    email: v.string(),
    phone: v.optional(v.string()),
     heading: v.optional(v.string()),
     blurb: v.optional(v.string()),
    socialLinks: v.array(v.object({
      platform: v.string(),
      url: v.string(),
    })),
  });
  export const heroEditable = v.object({
  name: v.string(),
  headline: v.string(),
  intro: v.string(),
  stats: v.array(v.object({ label: v.string(), value: v.string() })),
});
export const aboutEditable = v.object({
  paragraphs: v.array(v.string()),
});

export const contactEditable = v.object({
  email: v.string(),
  heading: v.optional(v.string()),
  blurb: v.optional(v.string()),
  socialLinks: v.array(v.object({ platform: v.string(), url: v.string() })),
});
export const experienceEditable = v.object({
  role: v.string(),
  company: v.string(),
  startDate: v.string(), // "2024-01"
  endDate: v.optional(v.string()), // missing = still working there
  description: v.string(),
});
export const projectEditable = v.object({
  title: v.string(),
  blurb: v.string(),
  tag: v.optional(v.string()),
  techStack: v.array(v.string()),
  imageAlt: v.optional(v.string()),
  liveUrl: v.optional(v.string()),
});