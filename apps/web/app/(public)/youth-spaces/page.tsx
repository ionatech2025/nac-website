import { redirect } from "next/navigation";

/** Youth Spaces landing is now Youth Hubs. */
export default function YouthSpacesRedirectPage() {
  redirect("/youth-hubs");
}
