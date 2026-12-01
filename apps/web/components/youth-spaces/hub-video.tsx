import { getSafeEmbedSrc } from "@/lib/video-embed";
import { parseVideoUrl } from "@/lib/video-provider";
import styles from "./hub-video.module.css";

type Props = {
  hubName: string;
  videoUrl: string | null | undefined;
};

export function HubVideo({ hubName, videoUrl }: Props) {
  if (!videoUrl?.trim()) {
    return (
      <div className={styles.empty} role="note">
        <p className={styles.emptyTitle}>Hub video</p>
        <p className={styles.emptyText}>
          A hub video can be added in admin (YouTube or Vimeo link).
        </p>
      </div>
    );
  }

  const parsed = parseVideoUrl(videoUrl);
  if (!parsed.ok) {
    return (
      <p className={styles.blocked}>
        This hub video could not be embedded safely.
      </p>
    );
  }

  const src = getSafeEmbedSrc(parsed.provider, parsed.url);
  if (!src) {
    return (
      <p className={styles.blocked}>
        This hub video could not be embedded safely.
      </p>
    );
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.embed}>
        <iframe
          src={src}
          title={`${hubName} hub video`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  );
}
