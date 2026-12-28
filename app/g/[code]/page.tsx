import { redirect, notFound } from "next/navigation";
import { getNightByCode } from "@/lib/queries";
import { nightPath } from "@/lib/slugs";

export const dynamic = "force-dynamic";

export default async function GuestPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const night = await getNightByCode(code);
  if (!night || night.is_trial) notFound();
  redirect(nightPath(night, "/survey"));
}
