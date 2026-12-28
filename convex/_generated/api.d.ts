/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as about from "../about.js";
import type * as admin from "../admin.js";
import type * as auth from "../auth.js";
import type * as contact from "../contact.js";
import type * as credential from "../credential.js";
import type * as experience from "../experience.js";
import type * as file from "../file.js";
import type * as hero from "../hero.js";
import type * as lib_listHelpers from "../lib/listHelpers.js";
import type * as lib_requireAdmin from "../lib/requireAdmin.js";
import type * as lib_sameContent from "../lib/sameContent.js";
import type * as lib_uploads from "../lib/uploads.js";
import type * as overview from "../overview.js";
import type * as projects from "../projects.js";
import type * as skills from "../skills.js";
import type * as users from "../users.js";
import type * as validators from "../validators.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  about: typeof about;
  admin: typeof admin;
  auth: typeof auth;
  contact: typeof contact;
  credential: typeof credential;
  experience: typeof experience;
  file: typeof file;
  hero: typeof hero;
  "lib/listHelpers": typeof lib_listHelpers;
  "lib/requireAdmin": typeof lib_requireAdmin;
  "lib/sameContent": typeof lib_sameContent;
  "lib/uploads": typeof lib_uploads;
  overview: typeof overview;
  projects: typeof projects;
  skills: typeof skills;
  users: typeof users;
  validators: typeof validators;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authUsername: import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
};
