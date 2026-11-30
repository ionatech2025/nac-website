import { redirect } from "next/navigation";

/** Region management is retired (AD-B11-06). Hubs replace it. */
export default function RetiredRegionsPage() {
  redirect("/admin/youth-hubs");
}
