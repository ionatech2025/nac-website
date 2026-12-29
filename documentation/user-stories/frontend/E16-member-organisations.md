# E16 — Member organisations

NAC is a network of member organisations. This epic is the public listing and detail pages. Homepage **Partners** (logos only) remain a separate content type (`listPublishedPartners`).

## Server contract (Dev B)

```ts
import {
  listPublishedMemberOrganisations,
  getPublishedMemberOrganisationBySlug,
  mediaVariantUrl,
} from "@repo/database";

const list = await listPublishedMemberOrganisations();
// each: name, slug, websiteUrl | null, socialUrl | null, logo? 

const detail = await getPublishedMemberOrganisationBySlug(slug);
// detail?.websiteUrl, socialUrl, logo — null → 404
```

- Logo: `mediaVariantUrl(logo, "medium")`.
- Website and social: only render when non-empty. HTTP(S) links use `target="_blank"` and `rel="noopener noreferrer"`. A social handle without a URL is shown as text.
- Drafts never appear — helpers return PUBLISHED only.

Suggested routes: `/member-organisations` and `/member-organisations/[slug]`.

### Membership landing + application (ISSUE-009 / ISSUE-013)

```ts
import { MEMBERSHIP_CATEGORIES } from "@repo/database";
import { submitMembershipAction } from "@/lib/membership-action";
// Form fields: category (FULL|ASSOCIATE|YOUTH), organisationName, contactName,
// email, phone?, message + honeypot `website`.
```

- Page sections on `/member-organisations`: Why Join (static) → categories/benefits (`MEMBERSHIP_CATEGORIES`) → directory → Become a Member form.
- Admin inbox: `/admin/membership-applications` (does not auto-create `MemberOrganisation`).

---

## FE-E16-01 Member organisations listing

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | `listPublishedMemberOrganisations` |

**As a** visitor,  
**I want** a Member organisations page listing NAC network members,  
**so that** I can see who belongs to the network.

### Acceptance criteria

- [x] Page reachable from primary navigation (or About / agreed IA link labelled “Member organisations”).
- [x] Shows published organisations in admin sort order.
- [x] Each card shows logo, name, and website and/or social media link when supplied.
- [x] Empty state when none are published.

---

## FE-E16-02 Organisation detail page

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | `getPublishedMemberOrganisationBySlug` |

**As a** visitor,  
**I want** a page for each member organisation with logo, name and website or social link,  
**so that** I can reach that organisation.

### Acceptance criteria

- [x] Shows name, logo when present, and website/social links when supplied.
- [x] Website and social URLs open in a new tab safely.
- [x] Unknown or unpublished slug returns 404.
- [x] Readable on mobile; logo has alt text from media.
