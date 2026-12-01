export default function PolicyLoading() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-[1100px] px-5 py-16 sm:px-8 lg:py-24">
        <div className="h-3 w-32 animate-pulse bg-black/10" />

        <div className="mt-8 h-12 w-80 max-w-full animate-pulse bg-black/10" />

        <div className="mt-8 space-y-3">
          {Array.from({ length: 12 }, (_, i) => (
            <div
              key={i}
              className="h-3 w-full animate-pulse bg-black/[0.06]"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
