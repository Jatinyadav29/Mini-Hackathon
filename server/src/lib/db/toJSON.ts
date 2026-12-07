import type { ToObjectOptions } from "mongoose";

/**
 * Shared `toJSON` settings: `_id` → `id` (string), no `__v`. Schemas pass extra keys to strip
 * (e.g. `passwordHash`) so they can never leak into a response, and optionally `extend` to add
 * computed fields (it runs for populated documents too).
 */
export function toJSONOptions(
  hidden: readonly string[] = [],
  extend?: (ret: Record<string, unknown>) => void,
): ToObjectOptions {
  return {
    virtuals: true,
    versionKey: false,
    transform(_doc, ret: Record<string, unknown>) {
      delete ret._id;
      for (const key of hidden) delete ret[key];
      extend?.(ret);
      return ret;
    },
  };
}
