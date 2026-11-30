# B11 — Youth Spaces (admin)

> Admin side of Epic E6. Frontend counterpart: [`../frontend/E06-youth-spaces.md`](../frontend/E06-youth-spaces.md).

## Hub remodel (current)

AD-B11-01–05 describe the **region** model (region, location, free-text partner, services, map link, up to five photos per space, Appendix A seed). That model is **superseded**. New work is AD-B11-06 onward.

Youth spaces belong to **hubs**. A space has a name, one image, a description, and one or more managing member organisations. A hub has a name, a context, three to five images, and the spaces it contains. The four hubs are: Urban Farming Hub, Youth CSO Hub, Women CSO Hub, and Green Public Spaces.

Videos can optionally belong to a hub (AD-B3-08). Those videos are what the hub page shows.

## AD-B11-01–05 (region model — superseded)

The stories below are done against the old model. Do not extend them. AD-B11-06 replaces the schema and admin UI.

## AD-B11-01 Manage regions

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | B3-12, E6-04 |

**As the** Site Admin,  
**I want** to add, rename, reorder and remove regions,  
**so that** the public Youth Spaces page groups spaces the way NAC describes its network.

### Acceptance criteria

- [x] Regions list shows name, display order and number of spaces.
- [x] Add a region; rename it or change its order inline.
- [x] Region names are unique (clear error on a duplicate).
- [x] A region can only be deleted when it has no spaces (two-step confirm); otherwise the admin is told to move its spaces first.

---

## AD-B11-02 Create and edit a youth space

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | B3-12, E6-02, E6-04, E6-06 |

**As the** Site Admin,  
**I want** to add and edit a youth space with its region, location, managing partner, description, services and map link,  
**so that** visitors see accurate, current information about each space.

### Acceptance criteria

- [x] Fields: name, slug (auto from name, editable, unique), region, location/area, managing or coordinating partner, description, services/activities (one per line), map link, display order.
- [x] Required: name, region, description. Everything else optional.
- [x] Map link must be an `http(s)` URL.
- [x] Draft → publish → unpublish → archive, like other CMS content; new spaces start as drafts.
- [x] List page: search (name, location, partner), filter by region and status, sorted by region order then space order.
- [x] Duplicate slug shows a clear error instead of failing.

---

## AD-B11-03 Space photos

| | |
| --- | --- |
| **Priority** | P2 |
| **Requirements** | B3-12, E6-03, B7-02 |

**As the** Site Admin,  
**I want** to upload up to five photos per space with captions and alt text, and reorder them,  
**so that** the space page shows what the space looks like.

### Acceptance criteria

- [x] Upload JPEG/PNG/WebP up to 2.5 MB each (shared B07 rules; thumbnails generated).
- [x] Maximum **5** photos per space; uploads past the limit are rejected with a message.
- [x] Caption and alt text editable per photo; move up/down; remove.
- [x] The first photo is the card image on the public landing page.
- [x] Removed photos are deleted from storage (B07 cleanup).

---

## AD-B11-04 Load Appendix A starter content

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E6-05, B10 |

**As the** iONA Technical Team,  
**I want** the four regions and the Appendix A spaces loadable in one step,  
**so that** NAC starts from the improvements document instead of typing everything.

### Acceptance criteria

- [x] One-click "Load starter spaces" on the empty Youth Spaces page, and the same data in `npm run db:seed`.
- [x] Idempotent: regions matched by name, spaces by slug — re-running never duplicates or overwrites admin edits.
- [x] Kunya loaded **once** (Q3).
- [x] Starter spaces load as **drafts** so NAC reviews spellings and the final list before publishing.

---

## AD-B11-05 Public data contract for the frontend

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E6-01, E6-02, E6-03 |

**As** Dev A,  
**I want** ready-made read helpers that only return published spaces,  
**so that** the public pages can't leak drafts.

### Acceptance criteria

- [x] `listPublishedYouthRegions()` — regions in admin order, each with its published spaces (in order) and their first photo; regions with no published spaces are left out.
- [x] `getPublishedYouthSpaceBySlug(slug)` — one published space with region and all photos; `null` for drafts/archived/unknown.
- [x] Photos include `altText` and thumbnail/medium variants (`mediaVariantUrl`).
- [x] Admin saves revalidate `/youth-spaces` and `/youth-spaces/<slug>`.

---

## AD-B11-06 Hubs

| | |
| --- | --- |
| **Priority** | P1 |
| **Supersedes** | AD-B11-01 (regions) |
| **Frontend** | FE-E6-05, FE-E6-06 |

**As the** Site Admin,  
**I want** to create and edit hubs,  
**so that** youth spaces are grouped the way NAC describes them now.

### Acceptance criteria

- [x] New `YouthHub`: name, slug (auto from name, editable, unique), context (long text), sort order, status (`DRAFT` / `PUBLISHED` / `ARCHIVED`). New hubs start as drafts.
- [x] Admin list at `/admin/youth-hubs`: name, order, status, image count, space count. Search by name; filter by status.
- [x] Required to save a draft: name and context. Required to **publish**: name, context, and 3–5 images (AD-B11-07). Publishing with fewer than 3 images shows a clear error and does not publish.
- [x] A hub can be deleted only when it has no spaces and no videos (two-step confirm). Otherwise the admin is told to move them first.
- [x] `YouthRegion` is removed from the admin UI. Existing spaces are set back to draft and left without a hub until an admin assigns one. They stay off the public site until then.
- [x] Update `documentation/database-schema.md` to match.

---

## AD-B11-07 Hub images (3–5)

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | AD-B11-06, B07 |

**As the** Site Admin,  
**I want** three to five photos on each hub, with captions, alt text and order,  
**so that** the hub page can show the place without a developer.

### Acceptance criteria

- [x] Upload JPEG/PNG/WebP up to 2.5 MB each (shared B07 rules; thumbnails generated).
- [x] A sixth upload is rejected with a message. Drafts may have fewer than three; publish still requires at least three (AD-B11-06).
- [x] Caption and alt text editable per photo; move up/down; remove.
- [x] The first photo is the card image on the Youth Spaces landing page.
- [x] Removed photos are deleted from storage when nothing else uses them (B07 cleanup).

---

## AD-B11-08 Youth space fields

| | |
| --- | --- |
| **Priority** | P1 |
| **Supersedes** | AD-B11-02, AD-B11-03 |
| **Depends on** | AD-B11-06 |
| **Frontend** | FE-E6-07 |

**As the** Site Admin,  
**I want** each youth space to have a name, region, location, one image, a description, a hub, and one or more managing organisations (name + website/social link),  
**so that** the hub page shows where the space is and who runs it.

### Acceptance criteria

- [x] Fields on create/edit: name, hub (required), region (required), location (optional), description, one image, managing organisations (name + http(s) website/social link, at least one for publish). Display order within the hub.
- [x] Retired from the form and from new writes: free-text `managingPartner`, services, map link, and the multi-photo gallery. One cover image on the space replaces `YouthSpaceImage` for admin.
- [x] Image: JPEG/PNG/WebP up to 2.5 MB, with alt text. Replacing it cleans up the old file when unused.
- [x] Managing organisations are entered as name + link (not picked from Member organisations). Organisation names must be unique within a hub (clear error on a duplicate).
- [x] Required to **publish**: hub, region, name, description, image, and at least one managing organisation with a name and link. New spaces start as drafts.
- [x] List at `/admin/youth-spaces`: search by name, filter by hub and status, sorted by hub order then space order. Region and location still shown.
- [x] Saves revalidate `/youth-spaces` and `/youth-spaces/<hub-slug>`.

---

## AD-B11-09 Seed the four hubs

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | AD-B11-06 |
| **Supersedes** | AD-B11-04 (Appendix A regions/spaces seed — do not run it for new environments) |

**As the** iONA Technical Team,  
**I want** the four hubs loadable in one step,  
**so that** NAC starts from the agreed list instead of typing the names.

### Acceptance criteria

- [x] Seed, in this order: **Urban Farming Hub**, **Youth CSO Hub**, **Women CSO Hub**, **Green Public Spaces**.
- [x] Same action on an empty hubs page ("Load starter hubs") and in `npm run db:seed`.
- [x] Idempotent: match by name. Re-running does not duplicate hubs or overwrite admin edits (context, images, order, status).
- [x] Seeded hubs are **drafts** with no images, so they cannot be published until photos are added.

---

## AD-B11-10 Public data contract

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | AD-B11-06, AD-B11-07, AD-B11-08, AD-B3-08 |
| **Frontend** | FE-E6-05–08 |

**As** Dev A,  
**I want** published-only helpers for hubs,  
**so that** public pages cannot leak drafts or query Prisma.

### Acceptance criteria

- [x] `listPublishedYouthHubs()` — published hubs in admin order. Each includes name, slug, context, and the first image. Hubs with no published state are omitted (drafts and archived never returned).
- [x] `getPublishedYouthHubBySlug(slug)` — one published hub, or `null`. Includes all hub images in order, its published spaces in order, and its published videos in order (AD-B3-08).
- [x] Each space includes name, description, region, location (optional), its one image, and managing organisations (`name`, `websiteUrl`).
- [x] Images include alt text and thumb/medium variants (`mediaVariantUrl`).
- [x] `listPublishedYouthRegions` and `getPublishedYouthSpaceBySlug` remain exported until the frontend stories switch; new helpers are documented in `frontend/E06-youth-spaces.md` and `frontend/00-overview.md`.
- [x] Hub and space saves revalidate `/youth-spaces` and `/youth-spaces/<hub-slug>`.
