import { mediaVariantUrl } from "@repo/database";
import { MAX_UPLOAD_BYTES } from "../../../lib/media-limits";
import styles from "../albums/album-images.module.css";
import { FileDrop } from "../_components/form/file-drop";
import {
  addHubPhotos,
  moveHubPhoto,
  removeHubPhoto,
  updateHubPhoto,
} from "./image-actions";
import { HUB_IMAGE_MAX, HUB_IMAGE_MIN } from "./limits";

export type HubPhoto = {
  id: string;
  caption: string | null;
  media: { id: string; url: string; thumbUrl: string | null; altText: string | null };
};

export function HubPhotosPanel({ hubId, images }: { hubId: string; images: HubPhoto[] }) {
  const maxMb = MAX_UPLOAD_BYTES / (1024 * 1024);
  const remaining = HUB_IMAGE_MAX - images.length;

  return (
    <div className={styles.panel}>
      {remaining > 0 ? (
        <form action={addHubPhotos.bind(null, hubId)} className={styles.upload}>
          <FileDrop
            name="images"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
            folder="youth-hubs"
            multiple
            required
            hint={`JPEG, PNG or WebP · up to ${maxMb} MB each · ${remaining} more allowed · publish needs ${HUB_IMAGE_MIN}–${HUB_IMAGE_MAX}`}
          />
          <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>
            Upload photos
          </button>
        </form>
      ) : (
        <p className={styles.empty}>
          This hub has the maximum of {HUB_IMAGE_MAX} photos. Remove one to add another.
        </p>
      )}

      {images.length === 0 ? (
        <p className={styles.empty}>No photos yet. Drafts can have fewer than {HUB_IMAGE_MIN}.</p>
      ) : (
        <ul className={styles.grid}>
          {images.map((img, index) => (
            <li key={img.id} className={styles.card}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaVariantUrl(img.media, "thumb")}
                alt={img.media.altText ?? ""}
                className={styles.thumb}
              />
              <form action={updateHubPhoto.bind(null, img.id, hubId)} className={styles.cardForm}>
                <input
                  name="caption"
                  aria-label="Caption"
                  placeholder="Caption"
                  defaultValue={img.caption ?? ""}
                />
                <input
                  name="altText"
                  aria-label="Alt text"
                  placeholder="Alt text (describe the photo)"
                  defaultValue={img.media.altText ?? ""}
                />
                <div className={styles.cardActions}>
                  <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>
                    Save
                  </button>
                  {index > 0 ? (
                    <button
                      type="submit"
                      className={styles.btn}
                      aria-label="Move up"
                      title="Move up"
                      formAction={moveHubPhoto.bind(null, img.id, hubId, "up")}
                    >
                      ↑
                    </button>
                  ) : null}
                  {index < images.length - 1 ? (
                    <button
                      type="submit"
                      className={styles.btn}
                      aria-label="Move down"
                      title="Move down"
                      formAction={moveHubPhoto.bind(null, img.id, hubId, "down")}
                    >
                      ↓
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    className={`${styles.btn} ${styles.btnDanger}`}
                    formAction={removeHubPhoto.bind(null, img.id, hubId)}
                  >
                    Remove
                  </button>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
