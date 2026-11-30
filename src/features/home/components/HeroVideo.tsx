export function HeroVideo() {
  return (
    <video
      aria-hidden="true"
      src="/kaskal-hero.mp4"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      className="pointer-events-none fixed end-8 top-1/2 z-0 hidden h-[75vh] w-64 -translate-y-1/2 rounded-2xl border border-border-muted object-cover opacity-70 xl:block"
    />
  )
}
