"use client"

import * as React from "react"
import { Pause, Play } from "lucide-react"
import { cn } from "@/lib/utils"

// AC-18: the hero video plays muted in a loop. It can always be paused (WCAG 2.2.2) and does not
// start on its own when the device asks for reduced motion.
export function HeroVideo({ beschreibung, className }: { beschreibung: string; className?: string }) {
  const video = React.useRef<HTMLVideoElement>(null)
  const [laeuft, setLaeuft] = React.useState(false)

  // The browser starts it straight from the HTML (autoPlay); only reduced motion stops it again.
  React.useEffect(() => {
    const v = video.current
    if (!v) return
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) v.pause()
    else if (v.paused) v.play()?.catch(() => {})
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
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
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
