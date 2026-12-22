import { EntityLinksProvider } from "@/components/entity-links-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SkipLink } from "@/components/skip-link";
import { getPrimaryNav } from "@/lib/navigation";
import { listPublicEntityLinks } from "@/lib/public-entity-links";
import { getSiteSettings } from "@/lib/site-settings";
import styles from "./public.module.css";

// Safety net: even if an admin write misses an on-demand purge, public pages
// regenerate at most once a minute. On-demand purges (revalidateSite) make
// normal changes visible immediately.
export const revalidate = 60;

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, nav, entityLinks] = await Promise.all([
    getSiteSettings(),
    getPrimaryNav(),
    listPublicEntityLinks(),
  ]);

  return (
    <div className={styles.shell}>
      <SkipLink />
      <SiteHeader items={nav} />
      <main id="main" className={styles.main} tabIndex={-1}>
        <EntityLinksProvider links={entityLinks}>{children}</EntityLinksProvider>
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
