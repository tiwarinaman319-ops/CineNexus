export default function Loading() {
  return (
    <div className="min-h-screen bg-neutral-950 pt-32 px-6 max-w-7xl mx-auto">
      <div className="h-10 w-64 bg-neutral-900 rounded-lg animate-pulse mb-8" />
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 animate-pulse aspect-[2/3] flex flex-col justify-end p-4">
            <div className="h-6 w-3/4 bg-neutral-800 rounded mb-2" />
            <div className="h-4 w-1/2 bg-neutral-800 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}