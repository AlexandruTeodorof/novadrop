import { getMyProfile } from "@/lib/server/actions";
import { redirect } from "next/navigation";
import { ProfileClient } from "./profile-client";

export default async function MePage() {
  const result = await getMyProfile();

  if (!result.ok) redirect("/");
  if (result.data.isPartner) redirect("/p");
  if (!result.data.nickname) redirect("/");

  return <ProfileClient fan={result.data} />;
}
