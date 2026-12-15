import type { YouthHub, YouthRegion, YouthSpace, YouthSpaceOrganisation } from "@repo/database";
import { MAX_UPLOAD_BYTES } from "../../../lib/media-limits";
import { RICH_TEXT_HINT } from "../../../lib/rich-text";
import {
  imageUploadErrorMessage,
  type ImageUploadError,
} from "../../../lib/save-image-upload";
import { CmsStatusActions } from "../_components/cms-status-actions";
import { FileDrop } from "../_components/form/file-drop";
import { Field, FormFooter, FormSection, formClass } from "../_components/form/form-fields";
import { FormPage, StatusCard } from "../_components/form/form-page";
import { PreviewPanel } from "../_components/preview-panel";
import { createYouthSpace, updateYouthSpace } from "./actions";
import { ManagingOrgsFields } from "./managing-orgs-fields";
import {
  archiveYouthSpace,
  publishYouthSpace,
  unpublishYouthSpace,
} from "./space-status";

type SpaceWithRelations = YouthSpace & {
  image: { url: string; altText: string | null } | null;
  organisations: YouthSpaceOrganisation[];
  hub: { name: string; slug: string } | null;
  region: { name: string };
};

type Props = {
  space?: SpaceWithRelations;
  hubs: Pick<YouthHub, "id" | "name" | "status">[];
  regions: YouthRegion[];
  error?: string;
  saved?: boolean;
};

function errorCopy(error?: string): string | null {
  if (!error) return null;
  if (error === "validation") {
    return "Check hub, region, name, description, and organisation links (http:// or https://).";
  }
  if (error === "slug") return "Another space already uses that address.";
  if (error === "org-duplicate") {
    return "Two managing organisations share the same name in this hub. Use distinct names.";
  }
  if (error === "publish") {
    return "Publishing needs a hub, region, name, description, one photo, and at least one managing organisation with a link.";
  }
  if (error.startsWith("image-")) {
    return imageUploadErrorMessage(error.replace("image-", "") as ImageUploadError);
  }
  return "Something went wrong. Try again.";
}

export function SpaceForm({ space, hubs, regions, error, saved }: Props) {
  const action = space ? updateYouthSpace.bind(null, space.id) : createYouthSpace;
  const maxMb = MAX_UPLOAD_BYTES / (1024 * 1024);

  return (
    <FormPage
      backHref="/admin/youth-spaces"
      backLabel="Youth spaces"
      title={space ? space.name : "New youth space"}
      description="Spaces belong to a hub and keep their region and location. Managing organisations need a name and website or social link."
      status={space?.status}
      error={errorCopy(error)}
      saved={saved}
      aside={
        <>
          <StatusCard updatedAt={space?.updatedAt}>
            {space ? (
              <CmsStatusActions
                status={space.status}
                publish={publishYouthSpace.bind(null, space.id)}
                unpublish={unpublishYouthSpace.bind(null, space.id)}
                archive={archiveYouthSpace.bind(null, space.id)}
              />
            ) : null}
          </StatusCard>
          {space ? (
            <PreviewPanel
              title={space.name}
              lines={[
                { label: "Hub", value: space.hub?.name ?? "—" },
                { label: "Region", value: space.region.name },
                { label: "Location", value: space.location ?? "" },
                { label: "Organisations", value: String(space.organisations.length) },
                { label: "Photo", value: space.image ? "Uploaded" : "None" },
              ]}
            />
          ) : null}
        </>
      }
    >
      <form action={action} className={formClass}>
        <FormSection title="Details" description="Hub and region are required. Location is optional.">
          <Field label="Name" full>
            <input name="name" required placeholder="e.g. Kisaasi Youth Space" defaultValue={space?.name ?? ""} />
          </Field>
          <Field label="Hub">
            <select name="hubId" required defaultValue={space?.hubId ?? ""}>
              <option value="" disabled>
                Choose a hub
              </option>
              {hubs.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                  {h.status !== "PUBLISHED" ? ` (${h.status.toLowerCase()})` : ""}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Region">
            <select name="regionId" required defaultValue={space?.regionId ?? ""}>
              <option value="" disabled>
                Choose a region
              </option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Location / area" optional>
            <input name="location" placeholder="e.g. Kisaasi, Kampala" defaultValue={space?.location ?? ""} />
          </Field>
          <Field label="Slug" optional hint="Internal unique address. Generated from the name if empty.">
            <input name="slug" placeholder="kisaasi-youth-space" defaultValue={space?.slug ?? ""} />
          </Field>
          <Field label="Sort order" hint="Order within the hub. Lower first.">
            <input name="sortOrder" type="number" min={0} defaultValue={space?.sortOrder ?? 0} />
          </Field>
          <Field label="Description" full hint={RICH_TEXT_HINT}>
            <textarea
              name="description"
              required
              placeholder="A short description of the space and who it serves"
              defaultValue={space?.description ?? ""}
              style={{ minHeight: 120 }}
            />
          </Field>
        </FormSection>

        <FormSection title="Photo" description="One image. Required before publishing." single>
          <Field label="Space photo" group>
            <FileDrop
              name="image"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              folder="youth-spaces"
              currentUrl={space?.image?.url}
              hint={`JPEG, PNG or WebP · up to ${maxMb} MB`}
            />
          </Field>
          <Field label="Alt text" optional hint="Describe the photo for assistive tech.">
            <input name="imageAlt" defaultValue={space?.image?.altText ?? ""} placeholder="Young people at the space" />
          </Field>
        </FormSection>

        <FormSection
          title="Managing organisations"
          description="Each organisation needs a name and an http(s) website or social link. Add more with the button below."
          single
        >
          <ManagingOrgsFields
            initial={space?.organisations.map((o) => ({
              name: o.name,
              websiteUrl: o.websiteUrl,
            }))}
          />
        </FormSection>

        <FormFooter
          cancelHref="/admin/youth-spaces"
          submitLabel={space ? "Save changes" : "Create draft"}
        />
      </form>
    </FormPage>
  );
}
