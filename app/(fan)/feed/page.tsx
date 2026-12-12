import { Suspense } from "react";
import { getFeed, getMyProfile } from "@/lib/server/actions";
import { redirect } from "next/navigation";
import { FeedClient } from "./feed-client";

async function FeedLoader() {
  const profile = await getMyProfile();

  if (!profile.ok) redirect("/");
  if (profile.data.isPartner) redirect("/p");
  if (!profile.data.nickname) redirect("/");

  const feed = await getFeed();
  if (!feed.ok) redirect("/");

  return <FeedClient fan={profile.data} feed={feed.data} />;
}

export default function FeedPage() {
  return (
    <Suspense fallback={<div className="px-4 pt-6"><p className="nd-small">Loading...</p></div>}>
      <FeedLoader />
    </Suspense>
  );
}
