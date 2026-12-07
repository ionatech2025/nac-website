# ISSUE-007 — Resources nav + Digital Tools public page

| | |
| --- | --- |
| **Area** | Frontface — Navigation & Digital Tools |
| **Priority** | P1 |
| **Related** | E01 nav, E14 external links, E09 downloads/galleries; **depends on** [ISSUE-011](../admin/ISSUE-011-digital-tools-cms.md) for the tools list helper |
| **Status** | Done |

## Problem

Primary nav still says **Media** / **Documents**. Client wants:

- **Media** → **Resources**
- **Documents** → **Downloads**
- New child **Digital Tools** → a page listing all admin-managed digital tools (not only Youth Go Budget + SLOGBAA).

## Desired behaviour

### Navigation

```
Resources
  ├── Photos
  ├── Videos
  ├── Downloads        (was Documents; still routes to /downloads)
  ├── Blogs & News
  └── Digital Tools    → /digital-tools (or /resources/digital-tools)
```

Group parent label = **Resources**; parent `href` can stay `/galleries` or move to a Resources hub — prefer minimal route churn: keep photo/video/download/news URLs, only rename labels + add Digital Tools.

### Digital Tools page

- Lists every published/active tool from the public helper (name, URL, optional short blurb).
- External links: `target="_blank"` + `rel="noopener noreferrer"`.
- Empty list: clear empty state (no hard-coded Youth Go Budget / SLOGBAA fallbacks once ISSUE-011 has migrated data).
- Update footer / home “Partner tools” / programme GAP links to consume the **same list helper** (or a documented subset) so tools are not duplicated as fixed keys.

### Redirects

- Optional: none required if URLs for photos/videos/downloads/news stay the same.
- If any public path changes, add permanent redirects in `legacy-redirects.js`.

## Acceptance criteria

- [x] Nav labels: Resources, Downloads, Digital Tools.
- [x] Digital Tools page renders tools from `@repo/database` helper only (no Prisma in client).
- [x] Footer / partner-tools / programme external links use the new contract (no dead `youthGoBudget` / `slogbaa` hard keys after cutover).
- [x] E01 + E14 stories / data contract updated.
