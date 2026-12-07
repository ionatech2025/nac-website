import { prisma } from "@repo/database";
import { getClientIp } from "./client-ip";
import { consumeRateLimit, type RateLimitPolicy } from "./form-rate-limit";
import {
  MEMBERSHIP_HONEYPOT_FIELD,
  type MembershipFieldErrors,
  membershipApplicationSchema,
  membershipFieldErrors,
} from "./membership-schema";

export const MEMBERSHIP_RATE_LIMIT: RateLimitPolicy = {
  max: 5,
  windowMs: 10 * 60 * 1000,
};

export type SubmitMembershipResult =
  | { ok: true }
  | { ok: false; error: "validation"; fieldErrors: MembershipFieldErrors }
  | { ok: false; error: "rate-limited"; retryAfterSeconds: number }
  | { ok: false; error: "server" };

export async function submitMembershipApplication(
  raw: Record<string, unknown>,
): Promise<SubmitMembershipResult> {
  const honeypot = raw[MEMBERSHIP_HONEYPOT_FIELD];
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { ok: true };
  }

  const parsed = membershipApplicationSchema.safeParse({
    ...raw,
    phone:
      typeof raw.phone === "string" && raw.phone.trim() === ""
        ? undefined
        : raw.phone,
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "validation",
      fieldErrors: membershipFieldErrors(parsed.error),
    };
  }

  const ip = await getClientIp();
  const limit = consumeRateLimit(`membership:${ip}`, MEMBERSHIP_RATE_LIMIT);
  if (!limit.allowed) {
    return {
      ok: false,
      error: "rate-limited",
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }

  try {
    const { phone, ...rest } = parsed.data;
    await prisma.membershipApplication.create({
      data: {
        ...rest,
        phone: phone?.trim() || null,
      },
    });
    return { ok: true };
  } catch (err) {
    console.error("[membership] store failed", (err as Error).message);
    return { ok: false, error: "server" };
  }
}
