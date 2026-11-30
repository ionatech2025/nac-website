# E6 — Youth Spaces

> Admin side: [`../admin/B11-youth-spaces.md`](../admin/B11-youth-spaces.md). Video hub field: [`../admin/B03-content-management.md`](../admin/B03-content-management.md) (AD-B3-08).

## Hub remodel (current)

FE-E6-01–04 describe spaces **grouped by region**, with a space detail page. That UI is **superseded** by FE-E6-05–08. Do not keep building on regions, map links, services, or `/youth-spaces/[space-slug]`.

Public shape:

- `/youth-spaces` lists **hubs**.
- `/youth-spaces/[hubSlug]` is the hub page: context, 3–5 images, the spaces in that hub, and videos tagged with that hub.
- A space is a block on the hub page (name, region/location when present, one image, description, managing organisations with website/social links). It has no page of its own.
- Nav item stays **Youth Spaces**.

Hubs: Urban Farming Hub, Youth CSO Hub, Women CSO Hub, Green Public Spaces.

## Server contract (ready — AD-B11-10)

Import from `@repo/database` in server components. Helpers return **published** content only.

| Helper | Returns |
| --- | --- |
| `listPublishedYouthHubs()` | Published hubs in admin order: `name`, `slug`, `context`, first image (`images[0]`) |
| `getPublishedYouthHubBySlug(slug)` | One hub or `null` → `notFound()`. Images (admin order), published spaces (admin order), published videos for this hub (admin order) |
| `mediaVariantUrl(media, "thumb" \| "medium")` | Card image: `thumb`. Hub gallery and space image: `medium` |

Space fields on the hub page: `name`, `description`, `image`, optional `location`, `region: { name }`, `organisations: [{ name, websiteUrl }]`. Organisation links are the stored website/social URLs (not Member organisation pages).

Video fields: `title`, `description`, `provider`, `url`, optional `thumbnailMedia`.

Long text (`context`, space `description`) uses `<RichText>`. Empty optional fields are omitted. Organisation links use `rel="noopener noreferrer"` and `target="_blank"`.

Legacy region helpers (`listPublishedYouthRegions` / `getPublishedYouthSpaceBySlug`) still exist for the old UI. New FE-E6-05+ work must use the hub helpers only.

---

## FE-E6-01–04 (region model — superseded)

The stories below are done against regions and per-space pages. Leave them. New UI is FE-E6-05 onward.

## Server contract (ready — Dev B)

Import from `@repo/database` in server components. Both helpers return **published** content only.

| Helper | Returns |
| --- | --- |
| `listPublishedYouthRegions()` | `[{ id, name, spaces: [{ id, name, slug, location, description, managingPartner, services: string[], mapUrl, images: [first photo] }] }]` — regions in admin order; empty regions omitted |
| `getPublishedYouthSpaceBySlug(slug)` | `{ …space, region: { name }, images: [{ caption, media }] }` or `null` → call `notFound()` |
| `mediaVariantUrl(media, "thumb" \| "medium")` | Sized image URL (cards: `thumb`, detail/lightbox: `medium`); falls back to the original |

Each photo's `media` has `url`, `altText`, `thumbUrl`, `mediumUrl`, `width`, `height`. Admin saves revalidate `/youth-spaces` and `/youth-spaces/<slug>`, so use those routes (or tell Dev B if they change).

Starter spaces are loaded as **drafts**; publish a few in `/admin/youth-spaces` to see data locally.

---

## FE-E6-01 Youth Spaces landing by region

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E6-01 |

**As a** visitor,  
**I want** a Youth Spaces landing page with an introduction and spaces grouped by region,  
**so that** I can find a space near me.

### Acceptance criteria

- [x] `/youth-spaces` has intro copy (Appendix A programme summary) and one section per region.
- [x] Only published spaces appear, grouped under their region; empty regions are not shown. *(helper does this)*
- [x] Regions and spaces follow admin order.
- [x] Optional in-page jump links per region on long pages.

---

## FE-E6-02 Space cards with core fields

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E6-02 |

**As a** visitor,  
**I want** each space to show name, region, location, description, managing partner and services/activities,  
**so that** I know what the space offers and who runs it.

### Acceptance criteria

- [x] Card shows: first photo (`thumb`, with alt text), name, location, short description, managing/coordinating partner, services list.
- [x] Missing optional fields (photo, location, partner, services) are omitted cleanly — no empty labels.
- [x] Card links to the detail page.

---

## FE-E6-03 Space detail page with photos

| | |
| --- | --- |
| **Priority** | P2 |
| **Requirements** | E6-03 |

**As a** visitor,  
**I want** a detail page per space with photos,  
**so that** I can learn more about a specific space.

### Acceptance criteria

- [x] Route `/youth-spaces/[slug]` uses `getPublishedYouthSpaceBySlug`. *(seed `getYouthSpaceBySlug` for now; CMS helper swap is follow-up)*
- [x] Up to 5 photos render (`medium`) with alt text and captions when provided.
- [x] Unpublished, archived or unknown spaces 404.
- [x] Page title/description use the space name and description (E15 SEO).

---

## FE-E6-04 Optional map or location link

| | |
| --- | --- |
| **Priority** | P3 |
| **Requirements** | E6-06 |

**As a** visitor,  
**I want** an optional map or location link for a space,  
**so that** I can find it geographically.

### Acceptance criteria

- [x] If `mapUrl` exists, show an "Open in maps" link (admin validates it is `http(s)`).
- [x] External map links open in a new tab with `rel="noopener noreferrer"`.

---

## FE-E6-05 Youth Spaces landing lists hubs

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | `listPublishedYouthHubs` (AD-B11-10) |
| **Supersedes** | FE-E6-01 |

**As a** visitor,  
**I want** the Youth Spaces page to list hubs,  
**so that** I can choose Urban Farming, Youth CSO, Women CSO, or Green Public Spaces.

### Acceptance criteria

- [ ] `/youth-spaces` uses `listPublishedYouthHubs`. Draft and archived hubs are absent.
- [ ] Each hub card shows the first image (with alt text), the hub name, and a short excerpt of the context. The card links to `/youth-spaces/[slug]`.
- [ ] Hubs follow admin order.
- [ ] A hub with no published spaces still appears once the hub itself is published.
- [ ] Empty state when nothing is published: short message, no blank cards.
- [ ] Page title and description updated for hubs (E15). No region jump links.

---

## FE-E6-06 Hub page

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | `getPublishedYouthHubBySlug` (AD-B11-10) |
| **Supersedes** | FE-E6-03, FE-E6-04 |

**As a** visitor,  
**I want** a page per hub with its context and photos,  
**so that** I understand what that hub is before I look at its spaces.

### Acceptance criteria

- [ ] Route `/youth-spaces/[hubSlug]` uses `getPublishedYouthHubBySlug`. Unknown, draft, or archived hubs 404.
- [ ] Page shows the hub name, context (`<RichText>`), and every hub image (`medium`) with alt text and caption when present. Expect 3–5 images; do not invent extras.
- [ ] There is no map link and no region heading.
- [ ] Old space URLs (`/youth-spaces/[space-slug]`) 404. Do not add a space detail route.
- [ ] Page title and description use the hub name and context (E15).

---

## FE-E6-07 Spaces on the hub page

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | FE-E6-06 |
| **Supersedes** | FE-E6-02 |

**As a** visitor,  
**I want** each space on the hub page to show its name, photo, description, region/location, and who manages it,  
**so that** I can see the spaces inside that hub and open their websites or social pages.

### Acceptance criteria

- [ ] Spaces render in admin order under the hub gallery. Only published spaces of this hub appear.
- [ ] Each space shows: one image (`medium`, with alt text), name, description (`<RichText>`), region name, and location when present.
- [ ] Managing organisations are listed by name and link to their `websiteUrl` (new tab, `rel="noopener noreferrer"`).
- [ ] A space with no image or no organisations does not appear (those cannot be published). Do not show empty labels.
- [ ] If the hub has no published spaces, the hub page still renders context and images, with a short “no spaces yet” line.

---

## FE-E6-08 Videos for this hub

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | FE-E6-06, AD-B3-08 |

**As a** visitor,  
**I want** the hub page to play the videos tagged with that hub,  
**so that** Urban Farming (and the other hubs) show their own videos.

### Acceptance criteria

- [ ] The hub page lists only published videos whose hub is this hub, in admin order.
- [ ] Each video shows title, description when present, and playback from the stored YouTube/Vimeo URL (same rules as FE-E10-03 — no arbitrary embed HTML).
- [ ] Videos with no hub are not shown here. They stay on the main video gallery.
- [ ] Videos that do have a hub still appear on the main video gallery as well (FE-E10-03 is unchanged).
- [ ] When the hub has no tagged videos, the video block is omitted — no empty heading.
