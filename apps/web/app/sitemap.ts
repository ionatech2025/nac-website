import type { MetadataRoute } from "next";
import { listAllPublicEvents } from "@/lib/events-data";
import { listAlbumsPage } from "@/lib/galleries-data";
import { listMemberOrganisations } from "@/lib/member-organisations-data";
import { listArticlesPage } from "@/lib/news-data";
import { listOpportunities } from "@/lib/opportunities-data";
import { listProgrammes } from "@/lib/programmes-data";
import { absoluteUrl } from "@/lib/share-links";
import { listYouthHubs } from "@/lib/youth-spaces-data";

const STATIC_PATHS = [
  "/",
  "/about",
  "/staff",
  "/programmes",
  "/digital-tools",
  "/get-involved",
  "/youth-spaces",
  "/member-organisations",
  "/news",
  "/opportunities",
  "/events",
  "/events/archive",
  "/galleries",
  "/galleries/photos",
  "/galleries/videos",
  "/galleries/newsic",
  "/downloads",
  "/contact",
  "/privacy",
];

function entry(
  path: string,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number,
): MetadataRoute.Sitemap[number] {
  return {
    url: absoluteUrl(path),
    lastModified: new Date(),
    changeFrequency,
    priority,
  };
}

/** Public XML sitemap — excludes /admin and /complaints (E15-02). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, programmes, opportunities, events, hubs, members, albums] =
    await Promise.all([
      listArticlesPage({ page: 1, pageSize: 100 }),
      listProgrammes(),
      listOpportunities(),
      listAllPublicEvents(),
      listYouthHubs(),
      listMemberOrganisations(),
      listAlbumsPage({ page: 1, pageSize: 100 }),
    ]);

  const dynamic: MetadataRoute.Sitemap = [
    ...articles.items.map((article) =>
      entry(`/news/${article.slug}`, "weekly", 0.7),
    ),
    ...programmes.map((programme) =>
      entry(`/programmes/${programme.slug}`, "monthly", 0.7),
    ),
    ...opportunities.map((item) =>
      entry(`/opportunities/${item.slug}`, "weekly", 0.6),
    ),
    ...events.map((event) => entry(`/events/${event.slug}`, "weekly", 0.6)),
    ...hubs.map((hub) =>
      entry(`/youth-spaces/${hub.slug}`, "monthly", 0.6),
    ),
    ...members.map((org) =>
      entry(`/member-organisations/${org.slug}`, "monthly", 0.6),
    ),
    ...albums.items.map((album) =>
      entry(`/galleries/photos/${album.slug}`, "monthly", 0.5),
    ),
  ];

  return [
    ...STATIC_PATHS.map((path) =>
      entry(path, path === "/" ? "daily" : "weekly", path === "/" ? 1 : 0.8),
    ),
    ...dynamic,
  ];
}
