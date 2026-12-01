export default function ProductLoading() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-8 h-3 w-40 animate-pulse bg-black/10" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.22fr_0.78fr] lg:gap-12">
          <div>
            <div className="aspect-[4/4.55] animate-pulse bg-black/[0.06]" />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="aspect-square animate-pulse bg-black/[0.06]" />
              <div className="aspect-square animate-pulse bg-black/[0.06]" />
            </div>
          </div>

          <div className="space-y-5">
            <div className="h-4 w-32 animate-pulse bg-black/10" />
            <div className="h-12 w-3/4 animate-pulse bg-black/10" />
            <div className="h-5 w-28 animate-pulse bg-black/10" />
            <div className="h-12 w-full animate-pulse bg-black/[0.06]" />
            <div className="h-14 w-full animate-pulse bg-black/[0.06]" />
          </div>
        </div>
      </div>
    </main>
  );
}
