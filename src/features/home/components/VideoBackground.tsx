import { useEffect, useState } from 'react'
import { useVideoPlayback } from './useVideoPlayback'
import { VideoControl } from './VideoControl'

type VideoSource = {
  media?: string
  src: string
  type: string
}

async function headOk(url: string) {
  try {
    const res = await fetch(url, { method: 'HEAD' })
    return res.ok
  } catch {
    return false
  }
}

export function VideoBackground() {
  const { containerRef, videoRef, showVideo, playing, togglePlay, markFailed } = useVideoPlayback()
  const [posterError, setPosterError] = useState(false)
  const [sources, setSources] = useState<VideoSource[] | null>(null)

  useEffect(() => {
    let cancelled = false

    async function buildSources() {
      const [mobileOk, webmOk] = await Promise.all([
        headOk('/videos/hero-mobile.mp4'),
        headOk('/videos/hero.webm'),
      ])
      if (cancelled) return

      const next: VideoSource[] = []
      if (mobileOk) {
        next.push({
          media: '(max-width: 767px)',
          src: '/videos/hero-mobile.mp4',
          type: 'video/mp4',
        })
      }
      if (webmOk) {
        next.push({ media: '(min-width: 768px)', src: '/videos/hero.webm', type: 'video/webm' })
      }
      next.push({ src: '/videos/hero.mp4', type: 'video/mp4' })
      setSources(next)
    }

    void buildSources()
    return () => {
      cancelled = true
    }
  }, [])

  const controlVisible = showVideo && sources !== null

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/85 to-surface" />
        {!posterError && (
          <img
            src="/videos/hero-poster.png"
            alt=""
            decoding="async"
            className="animate-fade-in absolute inset-0 h-full w-full object-cover"
            onError={() => setPosterError(true)}
          />
        )}
        {showVideo && sources && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/videos/hero-poster.png"
            onError={markFailed}
          >
            {sources.map((source) => (
              <source
                key={`${source.media ?? 'all'}-${source.src}`}
                media={source.media}
                src={source.src}
                type={source.type}
              />
            ))}
          </video>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,44,42,0.55)_100%)]" />
      </div>
      <VideoControl playing={playing} onToggle={togglePlay} visible={controlVisible} />
    </>
  )
}
