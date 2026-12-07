import { z } from "zod";

/**
 * Must match Prisma `MembershipCategory` / `@repo/database` MEMBERSHIP_CATEGORY_VALUES.
 */
export const MEMBERSHIP_CATEGORY_VALUES = [
  "FULL",
  "ASSOCIATE",
  "YOUTH",
] as const;

export const MEMBERSHIP_LIMITS = {
  organisationName: { min: 2, max: 200 },
  contactName: { min: 2, max: 120 },
  email: { max: 254 },
  phone: { max: 40 },
  message: { min: 20, max: 5000 },
} as const;

/** Hidden field; humans leave it empty, naive bots fill it. */
export const MEMBERSHIP_HONEYPOT_FIELD = "website";

const text = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(min, `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be at most ${max} characters.`);

export const membershipApplicationSchema = z.object({
  category: z.enum(MEMBERSHIP_CATEGORY_VALUES, {
    error: "Choose a membership category.",
  }),
  organisationName: text(
    "Organisation name",
    MEMBERSHIP_LIMITS.organisationName.min,
    MEMBERSHIP_LIMITS.organisationName.max,
  ),
  contactName: text(
    "Contact name",
    MEMBERSHIP_LIMITS.contactName.min,
    MEMBERSHIP_LIMITS.contactName.max,
  ),
  email: z
    .string({ error: "Email is required." })
    .trim()
    .toLowerCase()
    .max(MEMBERSHIP_LIMITS.email.max, "Email is too long.")
    .pipe(z.email("Enter a valid email address.")),
  phone: z
    .string()
    .trim()
    .max(MEMBERSHIP_LIMITS.phone.max, "Phone is too long.")
    .optional(),
  message: text(
    "Message",
    MEMBERSHIP_LIMITS.message.min,
    MEMBERSHIP_LIMITS.message.max,
  ),
});

export type MembershipApplicationInput = z.infer<
  typeof membershipApplicationSchema
>;
export type MembershipField = keyof MembershipApplicationInput;
export type MembershipFieldErrors = Partial<Record<MembershipField, string>>;

export function membershipFieldErrors(
  error: z.ZodError,
): MembershipFieldErrors {
  const out: MembershipFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as MembershipField | undefined;
    if (field && !out[field]) out[field] = issue.message;
  }
  return out;
}
