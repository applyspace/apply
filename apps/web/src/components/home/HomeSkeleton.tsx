/** Placeholder of Home while its data streams in (same layout as the resting state, no shift). */
export function HomeSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[70rem] flex-col px-4 pt-14 pb-10 sm:px-8 md:pt-24" aria-busy="true">
      <div className="mx-auto flex w-full max-w-[42rem] flex-col items-center">
        <div className="h-11 w-64 animate-pulse rounded-xl bg-muted sm:h-14" />
        <div className="mt-4 h-5 w-80 max-w-full animate-pulse rounded-md bg-muted" />
        <div className="mt-9 h-13 w-full animate-pulse rounded-full bg-muted" />
        <div className="mt-3 h-8 w-full max-w-[36rem] animate-pulse rounded-full bg-muted" />
      </div>
      <div className="mt-14 grid gap-3 md:mt-16 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-[22rem] animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
