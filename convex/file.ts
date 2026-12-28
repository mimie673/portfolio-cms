import { mutation } from "./_generated/server";
import { requireAdmin } from "./lib/requireAdmin";

// Step 1 of an upload: only the signed-in admin gets an upload address
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});