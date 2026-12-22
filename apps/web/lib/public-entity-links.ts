import {
  listPublishedMemberOrganisations,
  listPublishedProgrammes,
  listPublishedYouthHubs,
} from "@repo/database";
import { cache } from "react";
import {
  programmeLinkPhrases,
  uniqueEntityLinks,
  type EntityLink,
} from "./entity-links";

export const listPublicEntityLinks = cache(async (): Promise<EntityLink[]> => {
  const [programmes, hubs, organisations] = await Promise.all([
    listPublishedProgrammes(),
    listPublishedYouthHubs(),
    listPublishedMemberOrganisations(),
  ]);

  const exact: EntityLink[] = [
    { phrase: "Newsic TV", href: "/galleries/newsic" },
    { phrase: "Youth Hubs", href: "/youth-spaces" },
  ];
  const aliases: EntityLink[] = [
    { phrase: "Newsic", href: "/galleries/newsic" },
    { phrase: "Youth Hub", href: "/youth-spaces" },
  ];

  for (const programme of programmes) {
    const href = `/programmes/${programme.slug}`;
    exact.push({ phrase: programme.title, href });
    for (const phrase of programmeLinkPhrases(programme.title)) {
      if (phrase !== programme.title) aliases.push({ phrase, href });
    }
    if (/^[a-z0-9]{2,12}$/i.test(programme.slug)) {
      aliases.push({ phrase: programme.slug, href });
    }
  }

  for (const hub of hubs) {
    exact.push({ phrase: hub.name, href: `/youth-spaces/${hub.slug}` });
  }

  for (const organisation of organisations) {
    const href = `/member-organisations/${organisation.slug}`;
    exact.push({ phrase: organisation.name, href });
    for (const phrase of programmeLinkPhrases(organisation.name)) {
      if (phrase !== organisation.name) aliases.push({ phrase, href });
    }
    if (/^[a-z0-9]{2,12}$/i.test(organisation.slug)) {
      aliases.push({ phrase: organisation.slug, href });
    }
  }

  const links = uniqueEntityLinks(exact);
  const claimed = new Set(links.map((link) => link.phrase));
  for (const alias of aliases) {
    const phrase = alias.phrase.replace(/\s+/g, " ").trim().toLowerCase();
    if (phrase.length < 3 || claimed.has(phrase)) continue;
    links.push({ phrase, href: alias.href });
    claimed.add(phrase);
  }

  return links.sort((a, b) => b.phrase.length - a.phrase.length);
});
