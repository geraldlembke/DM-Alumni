"use client"

import * as React from "react"
import { Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"

type VerbindungsApi = { saveData?: boolean; effectiveType?: string }

// AC-18: the hero video plays muted in a loop. It can always be paused (WCAG 2.2.2) and does not
// start on its own when the device asks for reduced motion – and, for the same reason the autoplay
// is gated at all (bandwidth), not on a slow or data-saving connection either: the roughly 9 MB file
// (design.md) would otherwise download unasked on mobile data. No `autoplay`/`preload="auto"` on the
// element itself, so no browser starts fetching it before this check has run; the poster stands in
// until the video is actually allowed to play, or the visitor taps the button themselves.
export function HeroVideo({ beschreibung, className }: { beschreibung: string; className?: string }) {
  const video = React.useRef<HTMLVideoElement>(null)
  const [laeuft, setLaeuft] = React.useState(false)

  React.useEffect(() => {
    const v = video.current
    if (!v) return
    const wenigerBewegung = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const verbindung = (navigator as Navigator & { connection?: VerbindungsApi }).connection
    const langsameVerbindung = verbindung?.saveData || ["slow-2g", "2g", "3g"].includes(verbindung?.effectiveType ?? "")
    if (wenigerBewegung || langsameVerbindung) return
    v.play()?.catch(() => {})
  }, [])

  function umschalten() {
    const v = video.current
    if (!v) return
    if (v.paused) v.play()?.catch(() => {})
    else v.pause()
  }

  return (
    <div className={cn("relative overflow-hidden rounded-[4px] bg-foreground", className)} style={{ aspectRatio: "16 / 9" }}>
      <video
        ref={video}
        src="/videos/digital-connect.mp4"
        poster="/videos/digital-connect-poster.jpg"
        muted
        loop
        playsInline
        preload="none"
        aria-label={beschreibung}
        onPlay={() => setLaeuft(true)}
        onPause={() => setLaeuft(false)}
        className="size-full object-cover"
      />
      <button
        type="button"
        onClick={umschalten}
        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-semibold text-foreground outline-none hover:bg-background focus-visible:ring-[1.5px] focus-visible:ring-foreground"
      >
        {laeuft ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5" />}
        {laeuft ? "Video anhalten" : "Video abspielen"}
      </button>
    </div>
  )
}
