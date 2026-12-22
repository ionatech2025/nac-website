"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { EntityLink } from "@/lib/entity-links";

const EntityLinksContext = createContext<EntityLink[]>([]);

export function EntityLinksProvider({
  links,
  children,
}: {
  links: EntityLink[];
  children: ReactNode;
}) {
  return (
    <EntityLinksContext.Provider value={links}>
      {children}
    </EntityLinksContext.Provider>
  );
}

export function useEntityLinks(): EntityLink[] {
  return useContext(EntityLinksContext);
}
