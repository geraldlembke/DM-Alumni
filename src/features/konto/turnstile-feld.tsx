"use client"

import * as React from "react"
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile"

// Cloudflare Turnstile (AC-11). The widget writes its token into the hidden form field
// "cf-turnstile-response"; Supabase checks it server-side. A token works only once, so the
// form resets the widget after each answer via `zuruecksetzen`.
export function TurnstileFeld({
  zuruecksetzen,
  onBereit,
}: {
  /** Any value that changes after a submission (e.g. the action state). */
  zuruecksetzen?: unknown
  onBereit?: (bereit: boolean) => void
}) {
  const widget = React.useRef<TurnstileInstance>(null)
  const ersterLauf = React.useRef(true)
  const [fehler, setFehler] = React.useState(false)

  React.useEffect(() => {
    if (ersterLauf.current) {
      ersterLauf.current = false
      return
    }
    widget.current?.reset()
    onBereit?.(false)
  }, [zuruecksetzen, onBereit])

  function erneutVersuchen() {
    setFehler(false)
    widget.current?.reset()
  }

  return (
    <div className="grid gap-2">
      <Turnstile
        ref={widget}
        siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
        options={{ language: "de", theme: "light", responseFieldName: "cf-turnstile-response" }}
        onSuccess={() => {
          setFehler(false)
          onBereit?.(true)
        }}
        onExpire={() => onBereit?.(false)}
        onError={() => {
          // Without this the widget just hangs and the button stays disabled with no explanation.
          setFehler(true)
          onBereit?.(false)
        }}
      />
      {fehler && (
        <p role="alert" className="text-sm font-medium text-primary-hover">
          Der Bot-Schutz konnte dich nicht prüfen. Lade die Seite neu oder öffne sie in einem anderen Browser.{" "}
          <button type="button" onClick={erneutVersuchen} className="underline underline-offset-4">
            Erneut versuchen
          </button>
        </p>
      )}
    </div>
  )
}
