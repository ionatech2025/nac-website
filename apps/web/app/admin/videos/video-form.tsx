import type { VideoLink, YouthHub } from "@repo/database";
import { MAX_UPLOAD_BYTES } from "../../../lib/media-limits";
import {
  imageUploadErrorMessage,
  type ImageUploadError,
} from "../../../lib/save-image-upload";
import { videoProviderErrorMessage } from "../../../lib/video-provider";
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
  archiveVideo,
  createVideo,
  publishVideo,
  unpublishVideo,
  updateVideo,
} from "./actions";

type VideoWithThumb = VideoLink & {
  thumbnailMedia: { url: string; altText: string | null } | null;
  hub: { name: string } | null;
};

type Props = {
  video?: VideoWithThumb;
  hubs: Pick<YouthHub, "id" | "name" | "status">[];
  error?: string;
  saved?: boolean;
};

function errorCopy(error?: string): string | null {
  if (!error) return null;
  if (error === "validation") return "Check the required fields and try again.";
  if (error === "hub") return "That hub could not be found. Choose another or None.";
  if (error === "newsic") return "Newsic TV videos must be YouTube links.";
  if (error.startsWith("url-")) {
    return videoProviderErrorMessage(error.replace("url-", ""));
  }
  if (error.startsWith("image-")) {
    return imageUploadErrorMessage(
      error.replace("image-", "") as ImageUploadError,
    );
  }
  return "Something went wrong. Try again.";
}

export function VideoForm({ video, hubs, error, saved }: Props) {
  const isEdit = Boolean(video);
  const action = isEdit ? updateVideo.bind(null, video!.id) : createVideo;
  const maxMb = MAX_UPLOAD_BYTES / (1024 * 1024);

  return (
    <FormPage
      backHref="/admin/videos"
      backLabel="Videos"
      title={isEdit ? "Edit video" : "New video"}
      description="YouTube or Vimeo links for Videos, or YouTube links marked as Newsic TV. Optionally tag a hub."
      status={video?.status}
      error={errorCopy(error)}
      saved={saved}
      aside={
        <>
          <StatusCard updatedAt={video?.updatedAt}>
            {video ? (
              <CmsStatusActions
                status={video.status}
                publish={publishVideo.bind(null, video.id)}
                unpublish={unpublishVideo.bind(null, video.id)}
                archive={archiveVideo.bind(null, video.id)}
              />
            ) : null}
          </StatusCard>
          {video ? (
            <PreviewPanel
              title={video.title}
              lines={[
                { label: "Provider", value: String(video.provider) },
                { label: "Hub", value: video.hub?.name ?? "None" },
                { label: "Newsic TV", value: video.isNewsic ? "Yes" : "No" },
                { label: "URL", value: video.url },
                {
                  label: "Thumbnail",
                  value: video.thumbnailMedia ? "Uploaded" : "None",
                },
              ]}
            />
          ) : null}
        </>
      }
    >
      <form action={action} className={formClass}>
        <FormSection title="Details" description="What the video is called and what it covers.">
          <Field label="Title" full>
            <input
              name="title"
              required
              placeholder="e.g. HIV prevention campaign launch"
              defaultValue={video?.title ?? ""}
            />
          </Field>
          <Field label="Description" optional full>
            <textarea
              name="description"
              placeholder="A short summary shown under the video"
              defaultValue={video?.description ?? ""}
            />
          </Field>
          <Field
            label="Newsic TV"
            hint="Newsic TV videos appear on the Newsic TV page, not the Videos gallery. YouTube only."
          >
            <input
              name="isNewsic"
              type="checkbox"
              defaultChecked={video?.isNewsic ?? false}
            />
          </Field>
          <Field
            label="Hub"
            optional
            hint="Shown on that hub’s public page. Newsic TV videos stay on Newsic TV only."
          >
            <select name="hubId" defaultValue={video?.hubId ?? ""}>
              <option value="">None</option>
              {hubs.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name}
                  {hub.status !== "PUBLISHED" ? ` (${hub.status.toLowerCase()})` : ""}
                </option>
              ))}
            </select>
          </Field>
        </FormSection>

        <FormSection title="Video link" description="Paste a YouTube or Vimeo page URL — not embed HTML.">
          <Field label="Video URL" full>
            <input
              name="url"
              type="url"
              required
              placeholder="https://www.youtube.com/watch?v=… or https://vimeo.com/…"
              defaultValue={video?.url ?? ""}
            />
          </Field>
          <Field label="Sort order" hint="Lower numbers appear first.">
            <input
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={video?.sortOrder ?? 0}
            />
          </Field>
        </FormSection>

        <FormSection
          title="Thumbnail"
          description="An optional custom preview image for the video card."
          single
        >
          <Field label="Thumbnail image" optional group>
            <FileDrop
              name="thumbnail"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
              folder="videos"
              currentUrl={video?.thumbnailMedia?.url}
              hint={`JPEG, PNG or WebP · up to ${maxMb} MB`}
            />
          </Field>
        </FormSection>

        <FormFooter
          cancelHref="/admin/videos"
          submitLabel={isEdit ? "Save changes" : "Create draft"}
        />
      </form>
    </FormPage>
  );
}
