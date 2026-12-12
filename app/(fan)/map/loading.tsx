export default function MapLoading() {
  return (
    <div className="flex flex-col h-[calc(100dvh-72px)] animate-pulse">
      <header className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="h-7 w-28 bg-nd-meteor rounded" />
        <div className="flex gap-1">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-9 h-9 bg-nd-meteor rounded-lg" />
          ))}
        </div>
      </header>
      <div className="flex-1 mx-4 mb-2 bg-nd-meteor rounded-2xl" />
    </div>
  );
}
