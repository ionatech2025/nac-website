import { revalidatePath } from "next/cache";

/**
 * Purge every public page after an admin content change.
 *
 * `revalidatePath(path, "layout")` on the root layout invalidates the whole
 * route tree (home, news, galleries, staff, downloads, nav/footer, admin…),
 * so new public routes never need to be listed here and no page is missed.
 * Pages regenerate on the next visit; content is low-traffic, so the cost is small.
 */
export function revalidateSite(): void {
  revalidatePath("/", "layout");
}
