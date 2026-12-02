import Link from "next/link";
import type { NavItem } from "@/lib/navigation";
import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";
import styles from "./site-header.module.css";

type Props = {
  items: NavItem[];
};

export function SiteHeader({ items }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label="NAC home">
          {/* eslint-disable-next-line @next/next/no-img-element -- same static brand asset as admin/login */}
          <img
            src="/brand/nac-logo.png"
            alt=""
            className={styles.logo}
            width={230}
            height={68}
          />
        </Link>

        <DesktopNav items={items} />
        <MobileNav items={items} />
      </div>
    </header>
  );
}
