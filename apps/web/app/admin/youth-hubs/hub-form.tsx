import type { YouthHub } from "@repo/database";
import { RICH_TEXT_HINT } from "../../../lib/rich-text";
import {
  imageUploadErrorMessage,
  type ImageUploadError,
} from "../../../lib/save-image-upload";
import { ConfirmDelete } from "../_components/confirm-delete";
import { CmsStatusActions } from "../_components/cms-status-actions";
import {
  Field,
  FormFooter,
  FormSection,
  formClass,
} from "../_components/form/form-fields";
import { FormPage, StatusCard } from "../_components/form/form-page";
import { PreviewPanel } from "../_components/preview-panel";
import {
  archiveHub,
  createHub,
  deleteHub,
  publishHub,
  unpublishHub,
  updateHub,
} from "./actions";
import { HubPhotosPanel, type HubPhoto } from "./hub-photos";
import { HUB_IMAGE_MAX, HUB_IMAGE_MIN } from "./limits";

type Props = {
  hub?: YouthHub;
  images?: HubPhoto[];
  spaceCount?: number;
  videoCount?: number;
  error?: string;
  saved?: boolean;
};

function errorCopy(error?: string): string | null {
  if (!error) return null;
  if (error === "validation") return "Name and context are required.";
  if (error === "slug") return "Another hub already uses that address.";
  if (error === "images") {
    return `Publishing needs ${HUB_IMAGE_MIN} to ${HUB_IMAGE_MAX} photos. This hub does not have that many yet.`;
  }
  if (error === "images-missing") return "Choose at least one photo to upload.";
  if (error === "photos-max") {
    return `A hub can have at most ${HUB_IMAGE_MAX} photos. Remove one first.`;
  }
  if (error === "not-empty") {
    return "Move this hub's spaces and videos to another hub before deleting it.";
  }
  if (error.startsWith("image-")) {
    return imageUploadErrorMessage(error.replace("image-", "") as ImageUploadError);
  }
  return "Something went wrong. Try again.";
}

export function HubForm({
  hub,
  images = [],
  spaceCount = 0,
  videoCount = 0,
  error,
  saved,
}: Props) {
  const isEdit = Boolean(hub);
  const action = isEdit ? updateHub.bind(null, hub!.id) : createHub;
  const blocked = spaceCount > 0 || videoCount > 0;
  const imageCount = images.length;

  return (
    <FormPage
      backHref="/admin/youth-hubs"
      backLabel="Hubs"
      title={isEdit ? hub!.name : "New hub"}
      description="A hub groups youth spaces. Drafts can have fewer than 3 photos. Publishing needs 3 to 5."
      status={hub?.status}
      error={errorCopy(error)}
      saved={saved}
      aside={
        hub ? (
          <>
            <StatusCard updatedAt={hub.updatedAt}>
              <CmsStatusActions
                status={hub.status}
                publish={publishHub.bind(null, hub.id)}
                unpublish={unpublishHub.bind(null, hub.id)}
                archive={archiveHub.bind(null, hub.id)}
              />
            </StatusCard>
            <PreviewPanel
              title={hub.name}
              lines={[
                {
                  label: "Photos",
                  value: `${imageCount} (publish needs ${HUB_IMAGE_MIN}–${HUB_IMAGE_MAX})`,
                },
                { label: "Spaces", value: String(spaceCount) },
                { label: "Videos", value: String(videoCount) },
                { label: "Order", value: String(hub.sortOrder) },
              ]}
            />
            {blocked ? null : (
              <ConfirmDelete
                action={deleteHub.bind(null, hub.id)}
                label="Delete hub"
                warning="Spaces and videos must already be moved off this hub."
              />
            )}
          </>
        ) : null
      }
    >
      <form action={action} className={formClass}>
        <FormSection title="Details" description="Name and context are required to save a draft.">
          <Field label="Name">
            <input
              name="name"
              required
              maxLength={200}
              defaultValue={hub?.name ?? ""}
              placeholder="e.g. Urban Farming Hub"
            />
          </Field>
          <Field
            label="Address"
            optional
            hint="Leave blank to build it from the name. Used later on the public hub page."
          >
            <input
              name="slug"
              maxLength={80}
              defaultValue={hub?.slug ?? ""}
              placeholder="urban-farming-hub"
            />
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={hub?.sortOrder ?? 0}
              style={{ maxWidth: 160 }}
            />
          </Field>
          <Field label="Context" full hint={RICH_TEXT_HINT}>
            <textarea
              name="context"
              required
              defaultValue={hub?.context ?? ""}
              style={{ minHeight: 160 }}
            />
          </Field>
        </FormSection>
        <FormFooter
          cancelHref="/admin/youth-hubs"
          submitLabel={isEdit ? "Save changes" : "Create draft"}
        />
      </form>

      {hub ? (
        <FormSection
          title="Photos"
          description={`Up to ${HUB_IMAGE_MAX} photos. The first one is the landing card image. Publish needs at least ${HUB_IMAGE_MIN}.`}
          single
        >
          <HubPhotosPanel hubId={hub.id} images={images} />
        </FormSection>
      ) : null}
    </FormPage>
  );
}
