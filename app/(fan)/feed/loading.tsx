export default function FeedLoading() {
  return (
    <div className="pb-4 animate-pulse">
      <header className="px-4 pt-5 pb-3 flex items-center justify-between">
        <div className="h-7 w-32 bg-nd-meteor rounded" />
        <div className="h-6 w-20 bg-nd-meteor rounded-full" />
      </header>

      <div className="px-4 space-y-5">
        {/* Countdown skeleton */}
        <div>
          <div className="h-10 w-24 bg-nd-meteor rounded mb-2" />
          <div className="h-4 w-48 bg-nd-meteor rounded" />
        </div>

        {/* AI companion skeleton */}
        <div className="h-11 w-full bg-nd-meteor/50 rounded-xl" />

        {/* Deals section */}
        <div>
          <div className="h-5 w-28 bg-nd-meteor rounded mb-3" />
          <div className="flex gap-3 overflow-hidden">
            {[1, 2].map((i) => (
              <div key={i} className="shrink-0 w-[240px] h-36 bg-nd-meteor rounded-xl" />
            ))}
          </div>
        </div>

        {/* Challenges section */}
        <div>
          <div className="h-5 w-36 bg-nd-meteor rounded mb-3" />
          <div className="flex gap-3 overflow-hidden">
            {[1, 2, 3].map((i) => (
              <div key={i} className="shrink-0 w-[220px] h-24 bg-nd-meteor rounded-xl" />
            ))}
          </div>
        </div>

        {/* Schedule skeleton */}
        <div>
          <div className="h-5 w-36 bg-nd-meteor rounded mb-3" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 w-full bg-nd-meteor rounded-lg mb-2" />
          ))}
        </div>
      </div>
    </div>
  );
}
