import { APP_NAME, APP_TAGLINE } from '@/lib/constants'
import kaskalMarkGreen from '@/assets/brand/kaskal-mark-green.svg'
import { useVideoPlayback } from './useVideoPlayback'
import { VideoControl } from './VideoControl'

export function HeroVideo() {
  const { containerRef, videoRef, showVideo, playing, togglePlay, markFailed } = useVideoPlayback()

  return (
    <div
      ref={containerRef}
      className="relative isolate mx-auto mt-6 aspect-video w-full max-w-3xl overflow-hidden rounded-2xl border border-primary/25 bg-surface-dark shadow-glow sm:rounded-3xl"
    >
      <img
        src="/videos/hero-poster.png"
        alt=""
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      {showVideo && (
        <video
          ref={videoRef}
          aria-hidden="true"
          src="/videos/map.mp4"
          className="absolute inset-0 size-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/videos/hero-poster.png"
          onError={markFailed}
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-surface-dark/20 via-transparent to-surface-dark/20"
      />
      <div className="absolute start-4 top-4 z-10 flex items-center gap-2.5 rounded-2xl border border-primary/30 bg-surface-dark/75 px-3 py-2 shadow-card backdrop-blur-md sm:start-6 sm:top-6 sm:gap-3 sm:px-4 sm:py-3">
        <img
          src={kaskalMarkGreen}
          alt=""
          className="size-9 drop-shadow-[0_0_12px_rgba(95,228,143,0.45)] sm:size-11"
        />
        <div>
          <h2 className="text-lg font-extrabold leading-tight tracking-tight text-foreground sm:text-xl">
            {APP_NAME}
          </h2>
          <p className="text-[0.7rem] font-semibold text-primary sm:text-xs">{APP_TAGLINE}</p>
        </div>
      </div>
      <VideoControl playing={playing} onToggle={togglePlay} visible={showVideo} />
    </div>
  )
}
