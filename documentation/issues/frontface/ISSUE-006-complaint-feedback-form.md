# ISSUE-006 — Anonymous form: Complaint or Feedback category

| | |
| --- | --- |
| **Area** | Frontface — Complaints / feedback |
| **Priority** | P1 |
| **Related** | E13, B05; **depends on** [ISSUE-010](../admin/ISSUE-010-complaint-feedback-kind.md) |
| **Status** | Open |

## Problem

The public form only frames submissions as complaints. NAC needs anonymous visitors to choose **Complaint** or **Feedback** before sending a message.

## Desired behaviour

- Required control: message category = `Complaint` | `Feedback` (labels as agreed with NAC).
- Copy on the page covers both kinds (title/intro: “Complaints & feedback” or equivalent) while keeping **anonymity** statements for both.
- Form posts the new kind field through the existing server action / API (`submitComplaintAction` / `POST /api/complaints`) once Dev B extends the contract.
- Do **not** add name, email, phone, or file upload.
- Keep path containing `complaint` (or extend privacy config with Dev B) so analytics skip and strict headers still apply.

## Note on existing `category` field

Today `category` is an optional free-text / subject chip (`COMPLAINT_CATEGORIES`). The new Complaint vs Feedback choice is a **separate required kind** (see ISSUE-010). Do not overload the old optional subject without Dev B’s migration.



[If inquiry, complaint, or feedback submission is attempted user should get a success or error message]

## Acceptance criteria

- [ ] Visitor must select Complaint or Feedback before submit; client + server validation.
- [ ] Success / error UX unchanged aside from updated wording.
- [ ] Honeypot and rate-limit behaviour unchanged.
- [ ] E13 story + server contract block updated after ISSUE-010 lands.
