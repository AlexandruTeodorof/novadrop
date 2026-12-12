export default function PartnerLoading() {
  return (
    <div className="px-4 pt-5 animate-pulse">
      <div className="h-8 w-48 bg-nd-meteor rounded mb-5" />
      <div className="grid grid-cols-2 gap-3 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-nd-meteor rounded-xl" />
        ))}
      </div>
      <div className="h-5 w-28 bg-nd-meteor rounded mb-3" />
      {[1, 2].map((i) => (
        <div key={i} className="h-20 w-full bg-nd-meteor rounded-xl mb-3" />
      ))}
    </div>
  );
}
