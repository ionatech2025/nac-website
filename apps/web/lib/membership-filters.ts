import type { MembershipApplicationStatus, Prisma } from "@repo/database";

export const MEMBERSHIP_VIEWS = ["inbox", "new", "read", "archived"] as const;
export type MembershipView = (typeof MEMBERSHIP_VIEWS)[number];

export const MEMBERSHIP_PAGE_SIZE = 25;

export type MembershipFilters = {
  view: MembershipView;
  q: string;
  page: number;
};

export type MembershipSearchParams = {
  view?: string;
  q?: string;
  page?: string;
};

export function parseMembershipFilters(
  sp: MembershipSearchParams,
): MembershipFilters {
  const view = (MEMBERSHIP_VIEWS as readonly string[]).includes(sp.view ?? "")
    ? (sp.view as MembershipView)
    : "inbox";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  return {
    view,
    q: (sp.q ?? "").trim().slice(0, 100),
    page,
  };
}

export function membershipWhere(
  f: MembershipFilters,
): Prisma.MembershipApplicationWhereInput {
  const where: Prisma.MembershipApplicationWhereInput = {};
  if (f.view === "archived") where.status = "ARCHIVED";
  else if (f.view === "new") where.status = "NEW";
  else if (f.view === "read") where.status = "READ";
  else where.status = { in: ["NEW", "READ"] satisfies MembershipApplicationStatus[] };

  if (f.q) {
    where.OR = [
      { organisationName: { contains: f.q, mode: "insensitive" } },
      { contactName: { contains: f.q, mode: "insensitive" } },
      { email: { contains: f.q, mode: "insensitive" } },
      { message: { contains: f.q, mode: "insensitive" } },
    ];
  }
  return where;
}

export function membershipListHref(
  f: MembershipFilters,
  overrides: Partial<MembershipFilters> = {},
): string {
  const merged = { ...f, ...overrides };
  const params = new URLSearchParams();
  if (merged.view !== "inbox") params.set("view", merged.view);
  if (merged.q) params.set("q", merged.q);
  if (merged.page > 1) params.set("page", String(merged.page));
  const qs = params.toString();
  return qs ? `/admin/membership-applications?${qs}` : "/admin/membership-applications";
}

export function hasActiveMembershipFilters(f: MembershipFilters): boolean {
  return Boolean(f.q) || f.view !== "inbox";
}
