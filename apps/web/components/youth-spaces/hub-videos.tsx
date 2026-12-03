import Image from "next/image";
import type { YouthHubVideo } from "@/lib/youth-spaces-data";
import { getSafeEmbedSrc, type EmbedProvider } from "@/lib/video-embed";
import { RichText } from "@/lib/rich-text-view";
import styles from "./hub-videos.module.css";

type Props = {
  hubName: string;
  videos: YouthHubVideo[];
};

export function HubVideos({ hubName, videos }: Props) {
  if (videos.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="hub-videos-heading">
      <h2 id="hub-videos-heading" className={styles.heading}>
        Videos from {hubName}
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
              {video.thumbnail ? (
                <div className={styles.thumb}>
                  <Image
                    src={video.thumbnail.url}
                    alt={video.thumbnail.altText}
                    width={640}
                    height={360}
                    className={styles.thumbImage}
                    sizes="(max-width: 900px) 100vw, 32vw"
                  />
                  <a
                    className={styles.play}
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className={styles.playLabel}>Watch</span>
                  </a>
                </div>
              ) : src ? (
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
              {video.description?.trim() ? (
                <RichText
                  text={video.description}
                  className={styles.description}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
