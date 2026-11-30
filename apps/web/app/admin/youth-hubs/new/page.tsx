import { requireAdmin } from "../../../../lib/require-admin";
import { HubForm } from "../hub-form";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewYouthHubPage({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  return <HubForm error={params.error} />;
}
