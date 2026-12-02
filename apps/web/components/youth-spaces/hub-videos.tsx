import type { YouthHubVideo } from "@/lib/youth-spaces-data";
import { getSafeEmbedSrc, type EmbedProvider } from "@/lib/video-embed";
import { RichText } from "@/lib/rich-text-view";
import styles from "./hub-videos.module.css";

type Props = {
  videos: YouthHubVideo[];
};

export function HubVideos({ videos }: Props) {
  if (videos.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="hub-videos-heading">
      <h2 id="hub-videos-heading" className={styles.heading}>
        Videos from this hub
      </h2>
      <ul className={styles.list}>
        {videos.map((video) => {
          const provider =
            video.provider === "YOUTUBE" || video.provider === "VIMEO"
              ? (video.provider as EmbedProvider)
              : null;
          const src = provider ? getSafeEmbedSrc(provider, video.url) : null;

          return (
            <li key={video.id} className={styles.item}>
              {src ? (
                <div className={styles.embed}>
                  <iframe
                    src={src}
                    title={video.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : (
                <p className={styles.blocked}>
                  This video could not be embedded. Only YouTube and Vimeo
                  links are supported.
                </p>
              )}
              <h3 className={styles.title}>{video.title}</h3>
              <RichText
                text={video.description}
                className={styles.description}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
