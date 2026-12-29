import type { MemberOrganisation } from "@repo/database";
import { MAX_UPLOAD_BYTES } from "../../../lib/media-limits";
import {
  imageUploadErrorMessage,
  type ImageUploadError,
} from "../../../lib/save-image-upload";
import { CmsStatusActions } from "../_components/cms-status-actions";
import { FileDrop } from "../_components/form/file-drop";
import {
  Field,
  FormFooter,
  FormSection,
  formClass,
} from "../_components/form/form-fields";
import { FormPage, StatusCard } from "../_components/form/form-page";
import { PreviewPanel } from "../_components/preview-panel";
import {
  archiveMemberOrganisation,
  createMemberOrganisation,
  publishMemberOrganisation,
  unpublishMemberOrganisation,
  updateMemberOrganisation,
} from "./actions";

type OrgWithLogo = MemberOrganisation & {
  logo: { url: string; altText: string | null } | null;
};

type Props = {
  organisation?: OrgWithLogo;
  error?: string;
  saved?: boolean;
};

function errorCopy(error?: string): string | null {
  if (!error) return null;
  if (error === "validation") {
    return "Check the name, website and social media link, then try again.";
  }
  if (error === "slug") return "Another organisation already uses that slug.";
  if (error.startsWith("logo-")) {
    return imageUploadErrorMessage(
      error.replace("logo-", "") as ImageUploadError,
    );
  }
  return "Something went wrong. Try again.";
}

export function OrganisationForm({ organisation, error, saved }: Props) {
  const isEdit = Boolean(organisation);
  const action = isEdit
    ? updateMemberOrganisation.bind(null, organisation!.id)
    : createMemberOrganisation;
  const maxMb = MAX_UPLOAD_BYTES / (1024 * 1024);

  return (
    <FormPage
      backHref="/admin/member-organisations"
      backLabel="Member organisations"
      title={isEdit ? "Edit organisation" : "New organisation"}
      description="NAC network members shown on the public Member organisations directory."
      status={organisation?.status}
      error={errorCopy(error)}
      saved={saved}
      aside={
        <>
          <StatusCard updatedAt={organisation?.updatedAt}>
            {organisation ? (
              <CmsStatusActions
                status={organisation.status}
                publish={publishMemberOrganisation.bind(null, organisation.id)}
                unpublish={unpublishMemberOrganisation.bind(null, organisation.id)}
                archive={archiveMemberOrganisation.bind(null, organisation.id)}
              />
            ) : null}
          </StatusCard>
          {organisation ? (
            <PreviewPanel
              title={organisation.name}
              lines={[
                { label: "Public URL", value: `/member-organisations/${organisation.slug}` },
                { label: "Logo", value: organisation.logo ? "Uploaded" : "None" },
                { label: "Website", value: organisation.websiteUrl ?? "" },
                { label: "Social", value: organisation.socialUrl ?? "" },
              ]}
            />
          ) : null}
        </>
      }
    >
      <form action={action} className={formClass}>
        <FormSection
          title="Details"
          description="Name, website and social media shown on the directory."
        >
          <Field label="Name" full>
            <input
              name="name"
              required
              placeholder="e.g. Hope Alive Initiative"
              defaultValue={organisation?.name ?? ""}
            />
          </Field>
          <Field label="Slug" optional hint="Generated from the name if left empty.">
            <input
              name="slug"
              placeholder="hope-alive-initiative"
              defaultValue={organisation?.slug ?? ""}
            />
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={organisation?.sortOrder ?? 0}
            />
          </Field>
          <Field
            label="Website"
            optional
            full
            hint="http:// or https:// — hidden on the public page if empty."
          >
            <input
              name="websiteUrl"
              type="url"
              placeholder="https://example.org"
              defaultValue={organisation?.websiteUrl ?? ""}
            />
          </Field>
          <Field
            label="Social media"
            optional
            full
            hint="Profile URL or handle such as @organisation — hidden if empty."
          >
            <input
              name="socialUrl"
              placeholder="https://facebook.com/… or @organisation"
              defaultValue={organisation?.socialUrl ?? ""}
            />
          </Field>
        </FormSection>

        <FormSection
          title="Logo"
          description="One logo for the directory card. A square PNG or WebP works best."
          single
        >
          <Field label="Organisation logo" group>
            <FileDrop
              name="logo"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              folder="member-organisations"
              required={!isEdit && !organisation?.logo}
              currentUrl={organisation?.logo?.url}
              hint={`JPEG, PNG or WebP · up to ${maxMb} MB`}
            />
          </Field>
        </FormSection>

        <FormFooter
          cancelHref="/admin/member-organisations"
          submitLabel={isEdit ? "Save changes" : "Create draft"}
        />
      </form>
    </FormPage>
  );
}
