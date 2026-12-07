# E14 — External links and social media

## FE-E14-01 External service links from settings

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E14-01 |

**As a** visitor,  
**I want** Digital Tools (partner platforms) from an editable admin list,  
**so that** Youth Go Budget, SLOGBAA and any further tools stay reachable if URLs change.

### Acceptance criteria

- [x] Links render from Digital Tools in footer / home / `/digital-tools` / GAP programme contexts (ISSUE-007 / ISSUE-011).
- [x] Marked external and open safely (`rel="noopener noreferrer"` `target="_blank"`).
- [x] Nav: **Resources** → Digital Tools.

> **Server contract (ISSUE-011):**
> - `listPublishedDigitalTools()` from `@repo/database` → `{ id, name, url, description, sortOrder }[]` (published only).
> - Or via layout helper: `getSiteSettings().digitalTools` / `.external` (label+href derived from tools).
> - Social still from `getPublicSiteSettings().social` (`facebook` / `x` / `instagram` / `youtube` / `linkedin` / `tiktok` — empty = hide).
> - WhatsApp buttons (FE-E14-04): use `contact.whatsapp` (digits or `wa.me` URL).
> - Legacy `SiteSetting` key `external` may still exist but is no longer written by admin.

---

## FE-E14-02 Social profile links in footer

| | |
| --- | --- |
| **Priority** | P1 |
| **Requirements** | E14-02 |

**As a** visitor,  
**I want** social media profile links in the footer,  
**so that** I can follow NAC on its platforms.

### Acceptance criteria

- [x] Profile URLs come from site settings.
- [x] Icons/labels are accessible.

---

## FE-E14-03 Share buttons on content

| | |
| --- | --- |
| **Priority** | P2 |
| **Requirements** | E14-03 |

**As a** visitor,  
**I want** share buttons on articles, events and opportunities,  
**so that** I can share NAC content.

### Acceptance criteria

- [x] Share controls appear on article, event and opportunity detail pages.
- [x] Share uses the page’s canonical URL.

---

## FE-E14-04 WhatsApp action buttons

| | |
| --- | --- |
| **Priority** | P2 |
| **Requirements** | E14-04 |
| **Status** | Ready — Q8 decided (WhatsApp buttons, not feeds)

**As a** visitor,  
**I want** WhatsApp buttons to share or contact (not embedded feeds),  
**so that** I can reach NAC on the channel people already use.

### Acceptance criteria

- [x] WhatsApp share and/or contact buttons appear where designed (e.g. content share, footer/contact).
- [x] Target number/link comes from site settings when applicable.
- [x] No embedded social feed widgets in v1.

---

## FE-E14-05 Embedded social feeds — deferred

| | |
| --- | --- |
| **Priority** | P3 |
| **Requirements** | E14-05 |
| **Status** | Deferred — may come later |

Do not implement embedded feeds in v1.
