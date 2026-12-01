export default function SaleLoading() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="mb-8 h-3 w-28 animate-pulse bg-black/10" />

        <div className="mb-4 h-12 w-64 animate-pulse bg-black/10" />

        <div className="mb-10 h-4 w-80 max-w-full animate-pulse bg-black/[0.06]" />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from(
            { length: 8 },
            (_, index) => (
              <div key={index}>
                <div className="aspect-[4/5] animate-pulse bg-black/[0.06]" />
                <div className="mt-3 h-3 w-3/4 animate-pulse bg-black/10" />
                <div className="mt-2 h-3 w-1/3 animate-pulse bg-black/10" />
              </div>
            ),
          )}
        </div>
      </div>
    </main>
  );
}
