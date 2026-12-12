export default function CodesLoading() {
  return (
    <div className="px-4 pt-5 animate-pulse">
      <div className="h-8 w-24 bg-nd-meteor rounded mb-5" />
      <div className="h-12 w-full bg-nd-meteor rounded-xl mb-6" />
      <div className="h-5 w-28 bg-nd-meteor rounded mb-3" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-20 w-full bg-nd-meteor rounded-xl mb-3" />
      ))}
    </div>
  );
}
