import Image from "next/image";
import Link from "next/link";
import { RichText } from "@/lib/rich-text-view";
import type { YouthHubDetail } from "@/lib/youth-spaces-data";
import { HubSpaces } from "./hub-spaces";
import { HubVideos } from "./hub-videos";
import styles from "./hub-detail.module.css";

type Props = {
  hub: YouthHubDetail;
};

export function HubDetailView({ hub }: Props) {
  return (
    <article className={styles.page}>
      <p className={styles.eyebrow}>
        <Link href="/youth-spaces">Youth Hubs</Link>
        <span aria-hidden="true"> · </span>
        <span>Hub</span>
      </p>
      <h1 className={styles.title}>{hub.name}</h1>
      <RichText text={hub.context} className={styles.context} />

      {hub.images.length > 0 ? (
        <section className={styles.gallery} aria-label={`${hub.name} photos`}>
          <ul className={styles.galleryList}>
            {hub.images.map((photo) => (
              <li key={photo.id} className={styles.photo}>
                <Image
                  src={photo.url}
                  alt={photo.altText}
                  width={960}
                  height={640}
                  className={styles.photoImage}
                  sizes="(max-width: 900px) 100vw, 480px"
                />
                {photo.caption ? (
                  <p className={styles.caption}>{photo.caption}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className={styles.spaces} aria-labelledby="hub-spaces-heading">
        <h2 id="hub-spaces-heading" className={styles.heading}>
          Spaces in this hub
        </h2>
        <HubSpaces hubName={hub.name} spaces={hub.spaces} />
      </section>

      <HubVideos videos={hub.videos} />
    </article>
  );
}
