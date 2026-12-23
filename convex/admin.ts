import { query } from "./_generated/server";

export const status = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    return { signedIn: identity !== null };
  },
});