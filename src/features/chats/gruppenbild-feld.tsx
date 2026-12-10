"use client"

import * as React from "react"
import Cropper, { type Area } from "react-easy-crop"
import { Meldung } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { ERLAUBTE_BILDTYPEN, MAX_FOTO_BYTES, MELDUNGEN_PROFIL } from "@/features/profil/profil.schema"

export type GruppenbildWahl = { datei: File; bereich: Area | null; vorschau: string }

/** Adds the chosen file and cut-out to a form submission (same field names the server reads). */
export function wahlAnhaengen(daten: FormData, wahl: GruppenbildWahl | null) {
  if (!wahl) return
  daten.set("bild", wahl.datei)
  if (wahl.bereich) {
    daten.set("x", String(Math.round(wahl.bereich.x)))
    daten.set("y", String(Math.round(wahl.bereich.y)))
    daten.set("breite", String(Math.round(wahl.bereich.width)))
    daten.set("hoehe", String(Math.round(wahl.bereich.height)))
  }
}

export const HINWEIS_GRUPPENBILD =
  "Nur Bilder, an denen du die Rechte hast. Personen nur mit ihrem Einverständnis. JPG, PNG oder WebP bis 5 MB. Sehen nur eingeloggte Mitglieder."

// AC-27, AC-29, EC-14: choose an image, pick a 16:9 cut-out, see it before anything is saved.
export function GruppenbildFeld({
  id,
  vorschau,
  onWahl,
  onEntfernen,
  beschaeftigt = false,
  fehler: fehlerVonAussen,
}: {
  id: string
  /** The current image (saved, or just chosen). */
  vorschau: string | null
  onWahl: (wahl: GruppenbildWahl) => void
  /** Only where removing is possible. */
  onEntfernen?: () => void
  beschaeftigt?: boolean
  fehler?: string
}) {
  const [quelle, setQuelle] = React.useState<{ datei: File; url: string } | null>(null)
  const [lage, setLage] = React.useState({ x: 0, y: 0 })
  const [zoom, setZoom] = React.useState(1)
  const [bereich, setBereich] = React.useState<Area | null>(null)
  const [fehler, setFehler] = React.useState<string | null>(null)
  const datei = React.useRef<HTMLInputElement>(null)
  const meldung = fehler ?? fehlerVonAussen ?? null

  function gewaehlt(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ""
    if (!f) return
    // EC-14: checked right here; the server checks the image itself again.
    if (f.size > MAX_FOTO_BYTES || !(ERLAUBTE_BILDTYPEN as readonly string[]).includes(f.type)) {
      setFehler(MELDUNGEN_PROFIL.foto)
      return
    }
    setFehler(null)
    setLage({ x: 0, y: 0 })
    setZoom(1)
    setBereich(null)
    setQuelle({ datei: f, url: URL.createObjectURL(f) })
  }

  function uebernehmen() {
    if (!quelle) return
    onWahl({ datei: quelle.datei, bereich, vorschau: quelle.url })
    setQuelle(null)
  }

  return (
    <div className="grid gap-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
        {vorschau ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed or local preview address
          <img src={vorschau} alt="Vorschau des Gruppenbilds" className="size-full object-cover" />
        ) : (
          <p className="grid size-full place-items-center px-4 text-center text-sm text-muted-foreground">Noch kein Gruppenbild – die Karte zeigt das Kategorie-Symbol.</p>
        )}
      </div>
      <p id={`${id}-hinweis`} className="text-sm text-muted-foreground">
        {HINWEIS_GRUPPENBILD}
      </p>
      <div className="flex flex-wrap gap-2">
        <input
          ref={datei}
          id={id}
          type="file"
          accept={ERLAUBTE_BILDTYPEN.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-describedby={`${id}-hinweis`}
          onChange={gewaehlt}
        />
        <Button type="button" variant="contrast" disabled={beschaeftigt} onClick={() => datei.current?.click()}>
          {beschaeftigt ? "Wird gespeichert …" : vorschau ? "Bild ändern" : "Bild wählen"}
        </Button>
        {vorschau && onEntfernen && (
          <Button type="button" variant="outline" disabled={beschaeftigt} onClick={onEntfernen}>
            Bild entfernen
          </Button>
        )}
      </div>
      {meldung && <Meldung art="fehler">{meldung}</Meldung>}

      <Dialog open={Boolean(quelle)} onOpenChange={(offen) => !offen && setQuelle(null)}>
        <DialogContent className="max-w-[min(92vw,640px)]">
          <DialogTitle className="pr-12">Ausschnitt wählen</DialogTitle>
          <DialogDescription>Verschieb das Bild und zoom heran. So erscheint es auf der Gruppenkarte.</DialogDescription>
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-foreground">
            {quelle && (
              <Cropper
                image={quelle.url}
                crop={lage}
                zoom={zoom}
                aspect={16 / 9}
                showGrid={false}
                onCropChange={setLage}
                onZoomChange={setZoom}
                onCropComplete={(_, pixel) => setBereich(pixel)}
              />
            )}
          </div>
          <label className="grid gap-2 text-sm">
            Zoom
            <input type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="accent-primary" />
          </label>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setQuelle(null)}>
              Abbrechen
            </Button>
            <Button type="button" onClick={uebernehmen}>
              Übernehmen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
