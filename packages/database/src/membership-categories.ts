/**
 * Single source of truth for membership categories (ISSUE-009 / ISSUE-013).
 * Values must match Prisma `MembershipCategory`.
 */

export const MEMBERSHIP_CATEGORY_VALUES = [
  "FULL",
  "ASSOCIATE",
  "YOUTH",
] as const;

export type MembershipCategoryValue =
  (typeof MEMBERSHIP_CATEGORY_VALUES)[number];

export type MembershipCategoryInfo = {
  value: MembershipCategoryValue;
  slug: string;
  name: string;
  summary: string;
  benefits: string[];
};

export const MEMBERSHIP_CATEGORIES: readonly MembershipCategoryInfo[] = [
  {
    value: "FULL",
    slug: "full",
    name: "Full member",
    summary:
      "For established civil society organisations that want full participation in NAC governance, programmes and advocacy.",
    benefits: [
      "Voting rights in network decisions",
      "Priority access to programmes and hubs",
      "Visibility in the public membership directory",
      "Joint advocacy and learning spaces",
    ],
  },
  {
    value: "ASSOCIATE",
    slug: "associate",
    name: "Associate member",
    summary:
      "For organisations and networks that collaborate with NAC without taking on full membership responsibilities.",
    benefits: [
      "Partnership on selected programmes",
      "Invitations to network events and learning",
      "Directory listing when approved",
      "Pathways toward full membership",
    ],
  },
  {
    value: "YOUTH",
    slug: "youth",
    name: "Youth member",
    summary:
      "For youth-led groups and emerging organisations rooted in NAC’s youth organising work.",
    benefits: [
      "Access to youth hubs and peer networks",
      "Mentorship and capacity-building opportunities",
      "Support to grow into broader membership",
      "Amplification of youth-led campaigns",
    ],
  },
] as const;

export function membershipCategoryLabel(
  value: MembershipCategoryValue | string,
): string {
  return (
    MEMBERSHIP_CATEGORIES.find((c) => c.value === value)?.name ?? value
  );
}
