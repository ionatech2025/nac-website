/**
 * Member organisations (E16) — published orgs from `@repo/database`.
 */

import {
  getPublishedMemberOrganisationBySlug,
  listPublishedMemberOrganisations,
  mediaVariantUrl,
} from "@repo/database";

export type MemberOrganisationLogo = {
  url: string;
  altText: string;
};

export type MemberOrganisationListItem = {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string | null;
  socialUrl: string | null;
  logo: MemberOrganisationLogo | null;
};

export type MemberOrganisationDetail = MemberOrganisationListItem;

function toLogo(
  logo: {
    url: string;
    altText: string | null;
    thumbUrl?: string | null;
    mediumUrl?: string | null;
  } | null,
  orgName: string,
): MemberOrganisationLogo | null {
  if (!logo) return null;
  return {
    url: mediaVariantUrl(logo, "medium"),
    altText: logo.altText?.trim() || orgName,
  };
}

function toListItem(row: {
  id: string;
  name: string;
  slug: string;
  websiteUrl: string | null;
  socialUrl: string | null;
  logo: {
    url: string;
    altText: string | null;
    thumbUrl?: string | null;
    mediumUrl?: string | null;
  } | null;
}): MemberOrganisationListItem {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    websiteUrl: row.websiteUrl?.trim() || null,
    socialUrl: row.socialUrl?.trim() || null,
    logo: toLogo(row.logo, row.name),
  };
}

export async function listMemberOrganisations(): Promise<
  MemberOrganisationListItem[]
> {
  const rows = await listPublishedMemberOrganisations();
  return rows.map(toListItem);
}

export async function getMemberOrganisationBySlug(
  slug: string,
): Promise<MemberOrganisationDetail | null> {
  const row = await getPublishedMemberOrganisationBySlug(slug);
  if (!row) return null;
  return toListItem(row);
}
