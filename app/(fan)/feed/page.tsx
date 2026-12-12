import { getFeed, getMyProfile } from "@/lib/server/actions";
import { redirect } from "next/navigation";
import { FeedClient } from "./feed-client";

export default async function FeedPage() {
  const profile = await getMyProfile();

  if (!profile.ok) redirect("/");
  if (profile.data.isPartner) redirect("/p");
  if (!profile.data.nickname) redirect("/");

  const feed = await getFeed();
  if (!feed.ok) redirect("/");

  return <FeedClient fan={profile.data} feed={feed.data} />;
}
