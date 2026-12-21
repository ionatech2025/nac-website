# NAC Website — Database Schema Draft

**Source:** [`NAC_Rebuild_Requirements_Updated.md`](NAC_Rebuild_Requirements_Updated.md) §10 (and related rules in §8, §9, E13, B7–B9)  
**ORM:** Prisma (recommended) · **Database:** PostgreSQL  
**Executable draft:** [`packages/database/prisma/schema.prisma`](../packages/database/prisma/schema.prisma)  
**Owner:** Dev B (schema changes via PR). Dev A consumes typed data-access only.

---

## 1. Conventions both developers follow

| Rule                | Detail                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| IDs                 | `uuid` primary keys (`gen_random_uuid()` / Prisma `@default(uuid())`)                                                               |
| Timezone            | Store timestamps as `timestamptz` (UTC). **Display** public dates in `Africa/Kampala` unless an entity overrides (`Event.timezone`) |
| Publishing          | Most public content uses `ContentStatus`: `DRAFT` | `PUBLISHED` | `ARCHIVED`                                                        |
| Public reads        | Only `PUBLISHED` (and not archived). Draft/archived never leave the data-access layer to public pages                               |
| Slugs               | Unique per content type where used; immutable after publish preferred (redirect if changed)                                         |
| Media               | Files live in object storage (Cloudflare R2 via provider facade). DB stores metadata + URL/key (`MediaAsset`). **Images max 10 MB; PDFs max 5 MB** (presigned client upload) |
| Soft delete         | Prefer `ARCHIVED` (or inbox archive flags) over hard delete; confirm before hard delete in admin                                    |
| No revision history | Do not add version tables in v1                                                                                                     |
| Complaints          | **No** IP, user agent, referrer, cookies, geo, or visitor identifiers — ever                                                        |
| Secrets             | Connection strings and storage keys in env only                                                                                     |

### Ownership

| Dev A (frontend) | Dev B (admin / server) |
| --- | --- |
| Reads via typed query helpers (published only) | Owns Prisma schema, migrations, seed, validation |
| Requests schema changes by PR | Implements server actions, uploads, analytics, migration scripts |
| Builds against seed data | Guarantees draft content cannot leak publicly |

---

## 2. Enums

| Enum | Values | Used by |
| --- | --- | --- |
| `AdminRole` | `ADMIN` (default; extensible later) | `AdminUser` |
| `ContentStatus` | `DRAFT`, `PUBLISHED`, `ARCHIVED` | Articles, programmes, spaces, staff, albums, videos, documents, partners, slideshow, featured concepts, etc. |
| `EventStatus` | `DRAFT`, `PUBLISHED`, `CANCELLED`, `ARCHIVED` | `Event` |
| `OpportunityManualStatus` | `NONE`, `CLOSED`, `ARCHIVED` | `Opportunity.manualStatus` — **derived** public status is computed (see §3) |
| `VideoProvider` | `YOUTUBE`, `VIMEO` | `VideoLink` (allowlist) |
| `InquiryArchiveState` | optional via `isArchived` boolean | `Inquiry` |
| `ComplaintStatus` | `NEW`, `REVIEWED`, `CLOSED` | `Complaint` |
| `MembershipCategory` | `FULL`, `ASSOCIATE`, `YOUTH` | `MembershipApplication` |
| `MembershipApplicationStatus` | `NEW`, `READ`, `ARCHIVED` | `MembershipApplication` |
| `DeviceClass` | `MOBILE`, `TABLET`, `DESKTOP`, `UNKNOWN` | Analytics |
| `TeamMemberGroup` | `BOARD`, `SECRETARIAT` | `TeamMember.group` — public Team page sections |

**Do not** persist a denormalised “Open/Closed” opportunity status column as source of truth. Compute on read.

---

## 3. Opportunity derived status (application rule)

Stored fields: `openingDate`, `closingDate`, `manualStatus`.

| Result | When |
| --- | --- |
| **Archived** | `manualStatus = ARCHIVED` → hide from public list |
| **Closed** | `manualStatus = CLOSED`, **or** closing date has passed (end of day `Africa/Kampala`) |
| **Upcoming** | Published, not manually closed, and `openingDate` is set but not yet reached |
| **Open** | Otherwise (opening date reached or unset; closing date not passed); if no closing date, stays Open until admin closes |

Implement as a shared helper in `packages/database` (or validation package) used by public queries and admin UI.

---

## 4. Entity relationship overview

```text
AdminUser

SiteSetting (key/value)
PageContent (About, privacy, …)
KeyFigure

YouthHub 1──* YouthSpace (*──* MediaAsset via YouthSpaceImage; hubId optional during remodel)
YouthHub 1──* YouthHubImage → MediaAsset (3–5 on publish)
YouthHub 1──* VideoLink (optional hub on a video)
YouthRegion 1──* YouthSpace (legacy; removed from admin UI)
Programme 1──* ProgrammeStrategy
Programme *──* Document / Article (optional later via join; v1 can be soft links)

TeamMember
Article
Opportunity 1──* OpportunityAttachment → MediaAsset
Event
PhotoAlbum 1──* PhotoImage → MediaAsset
VideoLink (optional hubId → YouthHub)
Document → MediaAsset
Partner
FeaturedConcept
SlideshowImage → MediaAsset

Inquiry
Complaint          ← isolated; no FKs to visitors/analytics

AnalyticsEvent     ← short retention (optional raw)
AnalyticsDaily     ← roll-ups for dashboard
```

---

## 5. Tables (logical)

### 5.1 Auth

`AdminUser`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| email | citext/text UNIQUE | login |
| passwordHash | text | |
| role | `AdminRole` | default `ADMIN` |
| createdAt, updatedAt | timestamptz | |

v1: single row. Keep `role` for future multi-user without redesign.

---

### 5.2 Site configuration & static pages

`SiteSetting`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| key | text UNIQUE | e.g. `contact.email`, `social.facebook`, `external.youthGoBudget`, `homepage.sections` |
| value | jsonb | strings, arrays, or structured config |
| updatedAt | timestamptz | |

`PageContent`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| key | text UNIQUE | e.g. `privacy` (About Us uses `AboutPage`) |
| title | text | |
| body | text | sanitised HTML/Markdown source |
| updatedAt | timestamptz | |

`AboutPage` — singleton (`id = "about"`)

| Column | Type | Notes |
| --- | --- | --- |
| id | text PK | fixed `"about"` |
| title | text | page heading |
| mission, vision, whatWeDo | text | required in admin |
| why | text | optional |
| updatedAt | timestamptz | |

`AboutPageImage` — max **2** photos (enforced in upload layer)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| aboutPageId | text FK → AboutPage | cascade delete |
| mediaId | uuid FK → MediaAsset | |
| caption | text? | |
| sortOrder | int | |

`KeyFigure`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| label | text | e.g. “Organisations in the network” |
| value | text | store as text so “89+” works; or numeric + displayLabel |
| sortOrder | int | |
| updatedAt | timestamptz | |

---

### 5.3 Media

`MediaAsset`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| url | text | public object-storage URL |
| storageKey | text | private key/path |
| fileName | text | |
| mimeType | text | validate by content on upload |
| byteSize | int | enforce ≤ 10 MB images / 5 MB PDFs in the upload layer (`media-limits.ts`) |
| width, height | int? | images (filled at upload) |
| altText | text? | |
| thumbUrl, thumbKey | text? | 480px WebP variant for cards/grids (images only) |
| mediumUrl, mediumKey | text? | 1280px WebP variant for lightbox/hero (images only) |
| createdAt | timestamptz | |

Reusable for covers, logos, gallery images, PDFs. Public pages use `mediaVariantUrl(media, "thumb" | "medium")` (falls back to `url`). Documents are linked publicly as `/downloads/<documentId>`, which redirects to the current file, so replacing a PDF never breaks links (AD-B7-03). Unreferenced assets are deleted by a daily cron.

---

### 5.4 Organisation content

`Programme`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| title | text | |
| slug | text UNIQUE | |
| summary | text? | |
| body | text | sanitised |
| sortOrder | int | |
| status | ContentStatus | |
| publishedAt | timestamptz? | |
| createdAt, updatedAt | timestamptz | |

`ProgrammeGalleryImage` — max **3** photos (enforced in upload layer); first by sortOrder is the card cover

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| programmeId | uuid FK | cascade delete |
| mediaId | uuid FK → MediaAsset | |
| caption | text? | |
| sortOrder | int | |

`ProgrammeStrategy` — ordered strategies/activities

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| programmeId | uuid FK | cascade delete |
| title | text | |
| body | text? | |
| sortOrder | int | |

`YouthHub` (AD-B11-06 — replaces regions in admin/public UI)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| slug | text UNIQUE | |
| context | text | long description (rich-text conventions) |
| sortOrder | int | |
| status | ContentStatus | drafts may have &lt; 3 images; publish requires 3–5 |
| publishedAt | timestamptz? | |
| createdAt, updatedAt | timestamptz | |

`YouthHubImage`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| hubId | uuid FK → YouthHub | cascade delete |
| mediaId | uuid FK → MediaAsset | |
| caption | text? | |
| sortOrder | int | first image = landing card |

`YouthRegion` (legacy — kept in DB; admin UI removed)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text UNIQUE | Kampala, West Nile, … |
| sortOrder | int | |

`YouthSpace`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| regionId | uuid FK → YouthRegion | kept (AD-B11-08) |
| hubId | uuid? FK → YouthHub | required to publish |
| name | text | |
| slug | text UNIQUE | |
| location | text? | area / place (kept) |
| description | text | |
| managingPartner | text? | legacy free text — replaced by `YouthSpaceOrganisation` |
| services | text[] | legacy — retired from admin |
| mapUrl | text? | legacy — retired from admin |
| imageId | uuid? FK → MediaAsset | single cover photo |
| sortOrder | int | order within hub |
| status | ContentStatus | |
| createdAt, updatedAt | timestamptz | |

`YouthSpaceOrganisation` — managing orgs for a space (name + website/social link)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| spaceId | uuid FK → YouthSpace | cascade delete |
| name | text | unique within a hub (admin-enforced) |
| websiteUrl | text | http(s) only |
| sortOrder | int | |

`YouthSpaceImage` (legacy gallery — admin uses `YouthSpace.imageId`)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| spaceId | uuid FK | |
| mediaId | uuid FK → MediaAsset | |
| sortOrder | int | |
| caption | text? | |

`TeamMember`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| roleTitle | text | avoid SQL keyword `role` clash with AdminRole semantics |
| photoId | uuid? FK → MediaAsset | |
| biography | text? | only if NAC supplies |
| group | TeamMemberGroup | `BOARD` or `SECRETARIAT` (default `SECRETARIAT`) |
| sortOrder | int | within the group |
| status | ContentStatus | |
| createdAt, updatedAt | timestamptz | |

---

### 5.5 News & promotions

`Article`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| title | text | |
| slug | text UNIQUE | |
| excerpt | text? | |
| body | text | sanitised |
| coverImageId | uuid? FK | |
| author | text? | |
| status | ContentStatus | |
| publishedAt | timestamptz? | |
| seoTitle, seoDescription | text? | |
| ogImageId | uuid? FK | sharing image |
| viewCount | int | default 0 (P3) |
| createdAt, updatedAt | timestamptz | |

`Partner`, `FeaturedConcept`, `SlideshowImage` — as in conceptual model; each with `sortOrder`, `status`, optional `MediaAsset` / URL fields.

`MemberOrganisation` — NAC network members (public listing/detail; not homepage Partner logos)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| slug | text UNIQUE | |
| bio | text | short; rich-text conventions |
| websiteUrl | text? | optional external site |
| sortOrder | int | |
| status | ContentStatus | |
| publishedAt | timestamptz? | |
| createdAt, updatedAt | timestamptz | |

`MemberOrganisationImage` — max **3** photos (enforced in upload layer); first by sortOrder is the card cover

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| organisationId | uuid FK | cascade delete |
| mediaId | uuid FK → MediaAsset | |
| caption | text? | |
| sortOrder | int | |

---

### 5.6 Opportunities & events

`OpportunityType` (editable taxonomy — B6-04)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text UNIQUE | |
| slug | text UNIQUE | |
| sortOrder | int | |

`Opportunity`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| title | text | |
| slug | text UNIQUE | |
| typeId | uuid? FK → OpportunityType | |
| description | text | |
| openingDate | date? | |
| closingDate | date? | end-of-day Kampala when deriving |
| contactEmail | text | required for apply-by-email |
| contactPhone | text? | |
| applicationInstructions | text? | |
| manualStatus | OpportunityManualStatus | default `NONE` |
| status | ContentStatus | draft/publish for visibility of the record itself |
| viewCount | int | P3 |
| createdAt, updatedAt | timestamptz | |

`OpportunityAttachment`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| opportunityId | uuid FK | |
| mediaId | uuid FK → MediaAsset | PDF only, ≤ 5 MB |
| title | text? | |
| sortOrder | int | |

`Event`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| title | text | |
| slug | text UNIQUE | |
| description | text | |
| startAt, endAt | timestamptz | |
| timezone | text | default `Africa/Kampala` |
| location | text? | |
| imageId | uuid? FK | |
| registrationUrl | text? | external only |
| contact | text? | |
| status | EventStatus | |
| createdAt, updatedAt | timestamptz | |

Past vs upcoming = query on `endAt` / `startAt`, not a separate table.

---

### 5.7 Galleries & downloads

`PhotoAlbum` — title, slug?, coverMediaId?, sortOrder, status, timestamps  

`PhotoImage` — albumId, mediaId, caption, altText, sortOrder  

`VideoLink` — title, description, provider (`VideoProvider`), url, thumbnailMediaId?, hubId? (→ YouthHub; AD-B3-08), `isNewsic` (Newsic TV vs Videos), sortOrder, status  

`DocumentCategory` — name, slug, sortOrder  

`Document` — title, description, categoryId?, mediaId (PDF), fileType, byteSize, publishedAt, downloadCount, status  

---

### 5.8 Public forms

`Inquiry`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| name | text | |
| email | text | |
| subject | text | |
| message | text | |
| isRead | boolean | default false |
| isArchived | boolean | default false |
| createdAt | timestamptz | |

`Complaint` — anonymity hard rules

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| description | text | required |
| category | text? | |
| incidentDate | date? | |
| programmeOrPlace | text? | |
| status | ComplaintStatus | default `NEW` |
| adminNotes | text? | admin-only |
| submittedOn | date | prefer **date only**, not time |
| createdAt | timestamptz | server bookkeeping; do not expose publicly; avoid logging `description` |

**Forbidden columns on** `Complaint`**:** ip, userAgent, referrer, sessionId, fingerprint, geo, email, name, phone, attachment.

`MembershipApplication` — Become a Member inbox (ISSUE-009 / ISSUE-013); separate from published `MemberOrganisation`

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| category | MembershipCategory | `FULL`, `ASSOCIATE`, `YOUTH` |
| organisationName | text | |
| contactName | text | |
| email | text | |
| phone | text? | |
| message | text | |
| status | MembershipApplicationStatus | `NEW`, `READ`, `ARCHIVED` |
| adminNotes | text? | admin-only |
| createdAt | timestamptz | |

Does **not** auto-create directory rows.

---

### 5.9 Analytics

`AnalyticsEvent` (raw; kept 7 days)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| occurredAt | timestamptz | |
| path | text | |
| referrerHost | text? | |
| country, region, city | text? | from platform headers |
| deviceClass | DeviceClass | |
| browser, os | text? | classified then raw UA discarded |
| visitorHash | text | salted, **rotates daily** — not a stable person id |

`AnalyticsDaily` (dashboard source of truth after roll-up)

| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| date | date | |
| path | text | |
| referrerHost | text? | |
| country, city | text? | |
| deviceClass | DeviceClass? | |
| browser, os | text? | |
| views | int | |
| uniqueVisitors | int | |
| UNIQUE (date, path, referrerHost, country, city, deviceClass, browser, os) | | adjust dimensions as implemented |

`AnalyticsDayTotal` (one row per rolled-up day)

| Column | Type | Notes |
| --- | --- | --- |
| date | date PK | UTC day (visitor hash rotates at UTC midnight) |
| views | int | |
| uniqueVisitors | int | true distinct visitors for the day — `AnalyticsDaily.uniqueVisitors` can't be summed |
| rolledUpAt | timestamptz | |

Daily cron (`/api/cron/analytics-rollup`, 00:15 UTC) rolls every completed day into `AnalyticsDaily` + `AnalyticsDayTotal`, then deletes raw `AnalyticsEvent` rows older than **7 days** whose day is rolled up (AD-B8-02).

Never write analytics for `/admin/*` or complaint routes.

---

## 6. Indexes (minimum)

- Unique: all `slug` columns; `AdminUser.email`; `SiteSetting.key`; `PageContent.key`; taxonomy slugs  
- `status` + `sortOrder` / `publishedAt` on listable content  
- `Opportunity.closingDate`, `openingDate`, `manualStatus`  
- `Event.startAt`, `Event.endAt`, `Event.status`  
- `Inquiry.isRead`, `Inquiry.createdAt`  
- `Complaint.status`, `Complaint.submittedOn` (also drives the 30-day retention purge)  
- `AnalyticsDaily.date`, `AnalyticsDaily.path`  
- `AnalyticsEvent.occurredAt` (for cleanup jobs)

---

## 7. Seed expectations (Sprint 0)

1. One `AdminUser` (credentials via env / secure handoff).
2. `SiteSetting` keys for contact, social, Youth Go Budget, SLOGBAA. *(AD-B6-01: three JSON rows — `contact`, `social`, `external` — via `ensureSiteSettings()` / `getPublicSiteSettings()`)*
3. `PageContent` keys `about`, `privacy`.
4. Key figures: organisations / youth spaces (defaults 89 / 15; youth-space count still to confirm under Q3).
5. Youth regions + Appendix A spaces — **Kunya seeded once** (Q3: don't repeat). Implemented as `loadStarterYouthSpaces()` in `@repo/database` (run by `db:seed` and the admin "Load starter spaces" button); idempotent, spaces load as **drafts**.
6. Sample programmes: the four improved programmes with **GAP** naming (Q1/Q2; may change later).
7. A few articles, events, opportunities, documents for Dev A UI work.
8. Seed `OpportunityType` with at least **Volunteer** (Q11); add document categories when NAC supplies the full list.
9. Empty inquiry/complaint tables; analytics empty.
10. Site setting for inquiry notification email (testing address per Q5; replace before production).

---

## 8. Out of schema (v1)

- Applicant accounts / applications  
- Event registration records  
- Content revision / restore tables  
- Multi-admin membership tables (beyond `role` field)  
- Complaint attachments  
- Third-party analytics vendor tables

---

## 9. Open vs decided items that affect data

| Item                                | Status                                        | Impact                                                                       |
| ----------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------- |
| Q1 / Q2 Programme list / GAP naming | **Decided — use GAP** (may change later)      | Seed the four improved programmes with GAP naming; programmes stay admin-managed |
| Q3 Youth space count / Kunya        | **Partial — Kunya is one space**              | Seed one Kunya `YouthSpace` (merge both partners); count stays an editable `KeyFigure` |
| Q4 Complaint retention              | **Decided — 30 days**                         | No schema change: daily cron + lazy purge delete rows where `submittedOn + 30 days <= today` (Kampala); admin delete still available |
| Q5 Inquiry email notification       | **Decided**                                   | Configurable notification address in `SiteSetting` (testing address for now) |
| Q6 Structure / Reports / Comments   | **Decided — out of v1**                       | No nav-editing or extra report tables                                        |
| Q7 Password recovery                | **Decided — email**                           | No schema change; Auth.js (or equivalent) email reset                        |
| Q8 Social                           | **Decided — WhatsApp buttons**                | No feed tables; share/contact is UI + settings URLs                          |
| Q10 File size cap                   | **Updated — images 10 MB, PDFs 5 MB**         | Presigned R2 upload + `media-limits.ts`; originals kept                      |
| Q11 Opportunity types               | **Partial — Volunteer**                       | Seed `OpportunityType`; document categories still TBD                        |

---

## 10. Next engineering steps

1. Dev B: add Prisma client package scripts, migrate against a local Postgres, run seed.
2. Both: agree Zod schemas mirroring these tables in `packages/validation`.
3. Dev B: publish typed `getPublished*` helpers Dev A can import.
4. Freeze breaking changes behind migrations + changelog in PRs.
