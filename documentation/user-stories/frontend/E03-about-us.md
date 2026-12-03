# E3 — About Us

## Server contract (ready — extend for ISSUE-004)

```ts
import { getPublishedAboutPage, listKeyFigures, listPublishedProgrammes } from "@repo/database";
```

`getPublishedAboutPage()` returns `title`, `intro`, `mission`, `vision`, `whatWeDo`, `why`, `images` (1–2, admin order).  
**ISSUE-004 / AD-B3-09:** Intro, Mission, Vision, What we do, Why, and ≥1 image are **all required** on admin save. Hero uses those images (1 = static, 2 = carousel).

Render long text with `<RichText text={…} />`.

Admin side: [`../admin/B03-content-management.md`](../admin/B03-content-management.md) (AD-B3-09). Issue: [`../../issues/ISSUE-004-about-hero-intro.md`](../../issues/ISSUE-004-about-hero-intro.md).

---

## FE-E3-01 About Us page

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E3-01 |
| **Depends on** | Dev B About content API |

**As a** visitor,  
**I want** an About Us page with the improved organisational copy,  
**so that** I understand NAC’s history and purpose.

### Acceptance criteria

- [x] Page presents founded-2017 narrative and network description from editable content.
- [x] Improvements-document copy is used once loaded/migrated.
- [x] Page is reachable from primary navigation.

---

## FE-E3-02 Key figures block

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E3-02 |

**As a** visitor,  
**I want** to see key figures such as organisations in the network and youth spaces,  
**so that** NAC’s reach is concrete.

### Acceptance criteria

- [x] Figures are editable values from data (not hard-coded in components).
- [x] Default seed may show 89 organisations and 15 youth spaces pending confirmation (Q3).

---

## FE-E3-03 Rich text and media on About

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E3-03 |

**As a** visitor,  
**I want** formatted text, headings, links and images on About Us,  
**so that** the page is readable and visual.

### Acceptance criteria

- [x] Renders sanitised rich text (sanitisation owned by Dev B).
- [x] Headings, links and images display correctly and accessibly.

---

## FE-E3-04 Programme summaries linking out

| | |
| --- | --- |
| **Priority** | P2 |
| **Requirements** | E3-04 |

**As a** visitor,  
**I want** programme summaries on About that link to each programme page,  
**so that** I can dig into a programme from the organisation overview.

### Acceptance criteria

- [x] Summaries link to corresponding programme detail routes.
- [x] Only published programmes appear.

---

## FE-E3-05 About hero with image / carousel

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | AD-B3-09 (`images` ≥1 on saved About) |
| **Issue** | [ISSUE-004](../../issues/ISSUE-004-about-hero-intro.md) |

**As a** visitor,  
**I want** the About Us hero to show NAC imagery from the CMS,  
**so that** the page feels visual from the first screen.

### Acceptance criteria

- [x] Hero includes the About page title and at least one CMS image (`getPublishedAboutPage().images`).
- [x] **One** image → static hero media (accessible `alt`; caption optional / omit if empty).
- [x] **Two** images → hero **carousel** in admin sort order (controls + labels accessible; prefer reduced-motion friendly behaviour).
- [x] Hard-coded hero lead copy is removed or replaced once intro (FE-E3-06) ships; do not invent a second image source.
- [x] Mid-page About image gallery does not duplicate the same hero set (remove or empty once hero owns images).

---

## FE-E3-06 About intro below the hero

| | |
| --- | --- |
| **Priority** | P1 |
| **Depends on** | AD-B3-09 (`intro` on `getPublishedAboutPage`) |
| **Issue** | [ISSUE-004](../../issues/ISSUE-004-about-hero-intro.md) |

**As a** visitor,  
**I want** an About overview under the hero before Mission / Vision / What we do / Why,  
**so that** I get NAC’s story before the structured panels.

### Acceptance criteria

- [x] Public page order: Hero → **Intro** → Vision / Mission / What we do / Why → key figures → programmes.
- [x] Intro uses `<RichText>` from required `intro`.
- [x] Intro does not replace Mission / Vision / What we do / Why — those stay as separate sections.
