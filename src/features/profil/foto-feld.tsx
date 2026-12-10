"use client"

import * as React from "react"
import Cropper, { type Area } from "react-easy-crop"
import { Meldung } from "@/components/formular-teile"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog"
import { fotoEntwurfHochladen } from "./profil.actions"
import { ERLAUBTE_BILDTYPEN, MAX_FOTO_BYTES, MELDUNGEN_PROFIL } from "./profil.schema"
import { sicherAufrufen } from "@/lib/server-aktion"

export type FotoWert = { pfad: string | null; adresse: string | null }

// The voluntary profile photo (AC-11, AC-15, AC-19). Choosing one opens a square cut-out; the
// result is only a draft until the whole form is saved (AC-12).
export function FotoFeld({
  wert,
  initialen,
  onChange,
}: {
  wert: FotoWert
  initialen: string
  onChange: (neu: FotoWert) => void
}) {
  const [quelle, setQuelle] = React.useState<{ datei: File; url: string } | null>(null)
  const [lage, setLage] = React.useState({ x: 0, y: 0 })
  const [zoom, setZoom] = React.useState(1)
  const [bereich, setBereich] = React.useState<Area | null>(null)
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [laedt, starten] = React.useTransition()
  const datei = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => () => {
    if (quelle) URL.revokeObjectURL(quelle.url)
  }, [quelle])

  function gewaehlt(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ""
    if (!f) return
    // EC-6: checked right here, so nobody waits for an upload that cannot work.
    if (f.size > MAX_FOTO_BYTES || !(ERLAUBTE_BILDTYPEN as readonly string[]).includes(f.type)) {
      setFehler(MELDUNGEN_PROFIL.foto)
      return
    }
    setFehler(null)
    setLage({ x: 0, y: 0 })
    setZoom(1)
    setQuelle({ datei: f, url: URL.createObjectURL(f) })
  }

  function uebernehmen() {
    if (!quelle) return
    const daten = new FormData()
    daten.append("foto", quelle.datei)
    if (bereich) {
      daten.append("x", String(Math.round(bereich.x)))
      daten.append("y", String(Math.round(bereich.y)))
      daten.append("breite", String(Math.round(bereich.width)))
      daten.append("hoehe", String(Math.round(bereich.height)))
    }
    starten(async () => {
      const antwort = await sicherAufrufen(() => fotoEntwurfHochladen({ status: "leer" }, daten))
      if (antwort.status === "erfolg" && antwort.fotoPfad) {
        onChange({ pfad: antwort.fotoPfad, adresse: antwort.fotoAdresse ?? null })
      } else {
        setFehler(antwort.meldung ?? MELDUNGEN_PROFIL.foto)
      }
      setQuelle(null)
    })
  }

  return (
    <section aria-labelledby="foto-titel" className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-lg bg-muted p-5">
      <ProfilAvatar fotoAdresse={wert.adresse} initialen={initialen} name="" groesse="mittel" className={laedt ? "opacity-60" : undefined} />
      <div className="grid gap-3">
        <div>
          <h2 id="foto-titel" className="text-xs font-semibold uppercase tracking-wide">
            Profilfoto <span className="font-normal normal-case text-muted-foreground">(freiwillig)</span>
          </h2>
          <p id="foto-hinweis" className="mt-1 text-sm text-muted-foreground">
            Nur ein Foto von dir selbst. JPG, PNG oder WebP bis 5 MB. Sehen nur eingeloggte Mitglieder.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={datei}
            id="foto"
            type="file"
            accept={ERLAUBTE_BILDTYPEN.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-describedby="foto-hinweis"
            onChange={gewaehlt}
          />
          <Button type="button" variant="contrast" disabled={laedt} onClick={() => datei.current?.click()}>
            {laedt ? "Wird hochgeladen …" : wert.adresse ? "Foto ändern" : "Foto wählen"}
          </Button>
          {wert.adresse && (
            <Button type="button" variant="outline" disabled={laedt} onClick={() => onChange({ pfad: null, adresse: null })}>
              Foto entfernen
            </Button>
          )}
        </div>
        {fehler && <Meldung art="fehler">{fehler} Bitte versuch es erneut.</Meldung>}
      </div>

      {/* AC-19: square cut-out, move and zoom before anything is uploaded. */}
      <Dialog open={Boolean(quelle)} onOpenChange={(offen) => !offen && !laedt && setQuelle(null)}>
        <DialogContent className="max-w-[min(92vw,520px)]">
          <DialogTitle className="pr-12">Ausschnitt wählen</DialogTitle>
          <DialogDescription>Verschieb das Foto und zoom heran, bis du gut im Kreis sitzt.</DialogDescription>
          <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-foreground">
            {quelle && (
              <Cropper
                image={quelle.url}
                crop={lage}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setLage}
                onZoomChange={setZoom}
                onCropComplete={(_, pixel) => setBereich(pixel)}
              />
            )}
          </div>
          <label className="grid gap-2 text-sm">
            Zoom
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="accent-primary"
            />
          </label>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" disabled={laedt} onClick={() => setQuelle(null)}>
              Abbrechen
            </Button>
            <Button type="button" disabled={laedt} onClick={uebernehmen}>
              {laedt ? "Wird hochgeladen …" : "Übernehmen"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
