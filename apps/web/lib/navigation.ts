import { programmeNavLinks } from "./programmes-data";
import { youthSpacesNavLinks } from "./youth-spaces-nav";
import type { YouthSpacesNavColumn } from "./youth-spaces-nav";

export type NavLink = {
  label: string;
  href: string;
};

export type NavColumn = YouthSpacesNavColumn;

export type NavItem =
  | { type: "link"; label: string; href: string }
  | {
      type: "group";
      label: string;
      href: string;
      children: NavLink[];
      /** Desktop mega-style row instead of a tall vertical menu. */
      layout?: "vertical" | "horizontal";
      /** Optional hub columns (kept for mega panel typing; unused for Youth Hubs). */
      columns?: NavColumn[];
    };

/**
 * Primary navigation. Member organisations live under About Us;
 * Contact Us dropdown covers inquiries and complaints.
 */
export async function getPrimaryNav(): Promise<NavItem[]> {
  const [programmeChildren, youthChildren] = await Promise.all([
    programmeNavLinks(),
    youthSpacesNavLinks(),
  ]);

  return [
    { type: "link", label: "Home", href: "/" },
    {
      type: "group",
      label: "About NAC",
      href: "/about",
      children: [
        { label: "About NAC", href: "/about" },
        { label: "Our Team", href: "/staff" },
        { label: "Member organisations", href: "/member-organisations" },
      ],
    },
    {
      type: "group",
      label: "Programmes",
      href: "/programmes",
      children: programmeChildren,
    },
    {
      type: "group",
      label: "Youth Hubs",
      href: "/youth-spaces",
      layout: "vertical",
      children: youthChildren,
    },
    {
      type: "group",
      label: "Get Involved",
      href: "/get-involved",
      children: [
        { label: "Partner with Us", href: "/get-involved#partner" },
        { label: "Donate / Support Us", href: "/get-involved#donate" },
        { label: "Opportunities", href: "/opportunities" },
      ],
    },
    { type: "link", label: "Events", href: "/events" },
    {
      type: "group",
      label: "Resources",
      href: "/galleries",
      children: [
        { label: "Photos", href: "/galleries/photos" },
        { label: "Videos", href: "/galleries/videos" },
        { label: "Newsic TV", href: "/galleries/newsic" },
        { label: "Downloads", href: "/downloads" },
        { label: "Blogs & News", href: "/news" },
        { label: "Digital Tools", href: "/digital-tools" },
      ],
    },
    {
      type: "group",
      label: "Contact Us",
      href: "/contact",
      children: [
        { label: "Inquiries", href: "/contact" },
        { label: "Complaints & feedback", href: "/complaints" },
      ],
    },
  ];
}

/**
 * Active-state helper. Use `exact` for index links that share a prefix with
 * child routes (e.g. /programmes vs /programmes/gap).
 */
export function isNavActive(
  pathname: string,
  href: string,
  options?: { exact?: boolean },
): boolean {
  if (href === "/") return pathname === "/";
  if (options?.exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
