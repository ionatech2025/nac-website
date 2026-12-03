import Link from "next/link";
import { isNavActive, type NavItem } from "@/lib/navigation";
import styles from "./mobile-nav.module.css";

type Props = {
  items: NavItem[];
  pathname: string;
};

export function MobileNavList({ items, pathname }: Props) {
  return (
    <nav aria-label="Mobile primary">
      <ul className={styles.list}>
        {items.map((item) => {
          if (item.type === "link") {
            const active = isNavActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={active ? styles.activeLink : styles.link}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          }

          return (
            <li key={item.label} className={styles.group}>
              <p className={styles.groupLabel}>{item.label}</p>
              {item.columns && item.columns.length > 0 ? (
                <div className={styles.mega}>
                  <Link
                    href={item.href}
                    className={
                      isNavActive(pathname, item.href, { exact: true })
                        ? styles.activeLink
                        : styles.link
                    }
                  >
                    All youth hubs
                  </Link>
                  {item.columns.map((column) => (
                    <div key={column.heading}>
                      <Link
                        href={column.href}
                        className={
                          isNavActive(pathname, column.href, { exact: true })
                            ? styles.activeLink
                            : styles.link
                        }
                      >
                        {column.heading}
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className={styles.sublist}>
                  {item.children.map((child) => {
                    const active = isNavActive(pathname, child.href, {
                      exact: child.href === item.href,
                    });
                    return (
                      <li key={`${child.href}-${child.label}`}>
                        <Link
                          href={child.href}
                          className={active ? styles.activeLink : styles.link}
                          aria-current={active ? "page" : undefined}
                        >
                          {child.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
