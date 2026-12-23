// import { internalMutation } from "./_generated/server";
// import { v } from "convex/values";

// export const createUser = internalMutation({
//   args: {
//     method: v.object({
//       name: v.literal("usernamePassword"),
//       profile: v.object({}),
//     }),
//   },
//   returns: v.id("users"),
//   handler: async (ctx) => {
//     return await ctx.db.insert("users", {});
//   },
// });
import { internalMutation } from "./_generated/server";
import { v } from "convex/values";
declare const process: { env: Record<string, string | undefined> };
export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    // Sign-up is closed unless ALLOW_SIGNUP is switched on for this deployment
    if (process.env.ALLOW_SIGNUP !== "true") {
      throw new Error("Sign-up is closed");
    }
    // And only one account may ever exist
    const existing = await ctx.db.query("users").first();
    if (existing) {
      throw new Error("An account already exists");
    }
    return await ctx.db.insert("users", {});
  },
});