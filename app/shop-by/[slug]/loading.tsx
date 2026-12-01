export default function Loading() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-[1600px] animate-pulse px-4 py-16 sm:px-6 lg:px-10">
        {/* Heading placeholder */}
        <div className="h-3 w-32 rounded bg-neutral-200" />

        <div className="mt-7 h-10 w-3/4 max-w-2xl rounded bg-neutral-200" />

        {/* Description placeholder */}
        <div className="mt-6 max-w-3xl space-y-3">
          <div className="h-3 w-full rounded bg-neutral-100" />
          <div className="h-3 w-5/6 rounded bg-neutral-100" />
          <div className="h-3 w-2/3 rounded bg-neutral-100" />
        </div>

        {/* Content placeholder */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="aspect-[4/5] rounded bg-neutral-100"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
