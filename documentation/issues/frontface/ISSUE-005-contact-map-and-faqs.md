# ISSUE-005 — Contact: Google Map pin + FAQs (inquiry & complaint)

| | |
| --- | --- |
| **Area** | Frontface — Contact Us |
| **Priority** | P1 |
| **Related** | E12 contact/inquiries, E13 complaints; site settings address (`getPublicSiteSettings`) |
| **Status** | Open |
| **Admin pair** | None required for v1 (static FAQs; map uses existing contact address). Optional later: CMS FAQs. |

## Problem

Visitors on Contact flows (inquiry form and complaint/feedback form) need:

1. A **Google Map pin** for Network for Active Citizens (NAC).
2. An **FAQs** section.

These must appear whether the visitor is on the inquiry surface or the complaint/feedback surface.

## Desired behaviour

- On `/contact` (inquiry) **and** `/complaints` (anonymous complaint/feedback): show the same map embed (or linked map) and the same FAQ block.
- Map centres on NAC’s published address from site settings (empty address → hide map, do not show a broken embed).
- FAQs are **static copy for v1** (placeholder Q&As until NAC supplies final text). Use `<RichText>` only if FAQ answers are stored as rich text later.
- Do not weaken complaint privacy: no analytics on paths containing `complaint`; map iframe must not introduce identity capture.

## Suggested approach

1. Shared components, e.g. `ContactMap` + `ContactFaqs`, rendered from both contact and complaints page layouts.
2. Build the Maps embed/query from `settings.contact` address fields (or a dedicated optional `mapsEmbedUrl` in settings if a raw iframe URL is easier — coordinate with Dev B only if a new setting key is needed).
3. Keep complaint page headers (`no-referrer`, `noindex`, `no-store`) intact.

## Acceptance criteria

- [ ] Inquiry page shows NAC map pin + FAQs.
- [ ] Complaint/feedback page shows the same map pin + FAQs.
- [ ] Missing address hides the map rather than showing an empty/error frame.
- [ ] Complaint anonymity / no-tracking rules unchanged (E13).
- [ ] E12 / E13 stories updated with the new sections.
