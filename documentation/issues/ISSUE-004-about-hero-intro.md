# ISSUE-004 — About Us: hero images, intro copy, required photos

| | |
| --- | --- |
| **Area** | Admin CMS + public About Us |
| **Priority** | P1 |
| **Related** | ISSUE-002 (done), AD-B3-06 / AD-B3-09, FE-E3-05 / FE-E3-06, rich text (AD-B9-02) |
| **Status** | Open — AD-B3-09 done; FE-E3-05 / FE-E3-06 remaining |

## Problem

About Us already has structured Mission / Vision / What we do / Why and up to **2** photos (ISSUE-002). Gaps:

1. Photos sit in a mid-page gallery; the public **hero** is text-only (hard-coded lead under the title).
2. There is no editable **intro / overview** block between the hero and the four section panels.
3. Admin can save About with **zero** images — photos are optional today.

## Desired behaviour

### 1. Hero uses About images

- At least one uploaded About image appears in the **About Us hero**.
- If **two** images are present (admin max remains 2), the hero shows a **carousel** (ordered by admin sort order).
- One image → static hero media (no carousel chrome).
- Captions / alt text from CMS; empty caption omitted.
- Existing mid-page `AboutImages` strip: remove or stop duplicating hero images (prefer remove once hero owns them).

### 2. Intro content below the hero

- Admin must edit a new long-text field `intro` beside Mission / Vision / What we do / Why.
- Rich-text conventions same as other About fields (`RICH_TEXT_HINT` / `<RichText>`).
- Public page order:
  1. Hero (title + image / carousel)
  2. **Intro** (required)
  3. Vision / Mission / What we do / Why (all required)
  4. Key figures, programmes (unchanged)

### 3. Required fields and photos

**All of the following are required** to save About Us:

| Field | Rule |
| --- | --- |
| Title | Required |
| Intro | Required (rich text) |
| Mission | Required |
| Vision | Required |
| What we do | Required |
| Why | Required |
| Photos | At least **1**, at most **2** |

- Saving About fails if any copy field is empty/whitespace or `images.length < 1`.
- Clear admin errors (e.g. `error=validation`, `error=images-required`).
- Deleting the last photo is blocked; never leave zero photos after a successful save.
- Max remains **2** (`MAX_ABOUT_PHOTOS`); third upload still rejected.

## Suggested approach

**Dev B (admin / contract) — AD-B3-09 (first)**

1. Add `AboutPage.intro String @default("")` (+ migration).
2. Extend admin About form with required Intro; make Why required (no longer optional).
3. Enforce ≥1 image on save and on last-photo delete; update `getPublishedAboutPage()` to return `intro` + ordered `images`.
4. Update frontend data contract in `00-overview.md` and E03 server contract.

**Dev A (public UI) — FE-E3-05 / FE-E3-06**

1. Hero: title + first image or carousel when two images.
2. Intro block under hero; then existing `AboutSections`.
3. Drop duplicate mid-page image gallery if hero consumes the same set.

## Acceptance criteria

### Admin / API (AD-B3-09)

- [x] `intro` editable and **required** in `/admin/about`; returned by `getPublishedAboutPage()`.
- [x] Mission, Vision, What we do, Why, and Intro are all required on save.
- [x] Save rejected when About has fewer than 1 image; clear error message.
- [x] Last photo cannot be removed; max still 2; order preserved for carousel.
- [x] E03 / `00-overview` contract documents required `intro` + hero image rules.

### Public (FE-E3-05 / FE-E3-06)

- [ ] Hero shows About image(s); two images → carousel; one → static.
- [ ] Intro renders below hero (RichText), before Vision / Mission / What we do / Why.
- [ ] No duplicate hero images lower on the page.

## Stories

| ID | Owner | File |
| --- | --- | --- |
| AD-B3-09 | Dev B | [`../user-stories/admin/B03-content-management.md`](../user-stories/admin/B03-content-management.md) |
| FE-E3-05 | Dev A | [`../user-stories/frontend/E03-about-us.md`](../user-stories/frontend/E03-about-us.md) |
| FE-E3-06 | Dev A | same |
