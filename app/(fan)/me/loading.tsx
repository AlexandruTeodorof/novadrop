export default function ProfileLoading() {
  return (
    <div className="px-4 pt-5 animate-pulse">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 bg-nd-meteor rounded-full" />
        <div>
          <div className="h-6 w-32 bg-nd-meteor rounded mb-2" />
          <div className="h-4 w-20 bg-nd-meteor rounded" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-nd-meteor rounded-xl" />
        ))}
      </div>
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-14 w-full bg-nd-meteor rounded-xl mb-3" />
      ))}
    </div>
  );
}
