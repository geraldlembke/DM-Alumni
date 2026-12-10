"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { beschreibung as beschreibungVon, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { abgesichert } from "@/lib/server-aktion"
import { gruppeErstellen, type ChatZustand } from "./chats.actions"
import { GruppenbildFeld, wahlAnhaengen, type GruppenbildWahl } from "./gruppenbild-feld"
import { KATEGORIE_NAMEN } from "./chats.rules"
import { KATEGORIEN } from "./chats.schema"

const gruppeErstellenAbgesichert = abgesichert(gruppeErstellen)

// AC-16, AC-27, AC-29, EC-9, EC-14: name, category, open or private, optional description and image.
// "Abbrechen" closes without saving.
export function GruppeErstellenDialog() {
  const [offen, setOffen] = React.useState(false)
  const [wahl, setWahl] = React.useState<GruppenbildWahl | null>(null)
  const [zustand, erstellen, erstellt] = React.useActionState(gruppeErstellenAbgesichert, { status: "leer" } as ChatZustand)
  const fehler = zustand.feldFehler ?? {}

  // BUG-5: submitted through onSubmit, not action={} – React resets a form after every action, which
  // emptied all fields after a server error. This way the entries stay until the dialog closes.
  function absenden(ereignis: React.FormEvent<HTMLFormElement>) {
    ereignis.preventDefault()
    const daten = new FormData(ereignis.currentTarget)
    wahlAnhaengen(daten, wahl)
    React.startTransition(() => erstellen(daten))
  }

  return (
    <Dialog
      open={offen}
      onOpenChange={(neu) => {
        setOffen(neu)
        if (!neu) setWahl(null)
      }}
    >
      <DialogTrigger asChild>
        <Button type="button">
          <Plus aria-hidden="true" className="size-4" />
          Neue Gruppe erstellen
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogTitle className="pr-12">Neue Gruppe erstellen</DialogTitle>
        <DialogDescription>Du bist danach Verwalter:in der Gruppe.</DialogDescription>
        <form method="post" onSubmit={absenden} className="grid gap-4">
          {zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
          <Feld id="name" label="Gruppenname" pflicht fehler={fehler.name}>
            <Input
              id="name"
              name="name"
              required
              minLength={3}
              maxLength={60}
              placeholder="z. B. Medienprojekte 2026"
              aria-invalid={Boolean(fehler.name)}
              aria-describedby={beschreibungVon("name", fehler.name)}
              className={feldKlassen}
            />
          </Feld>
          <Feld id="beschreibung" label="Beschreibung" fehler={fehler.beschreibung}>
            <Textarea
              id="beschreibung"
              name="beschreibung"
              rows={3}
              maxLength={300}
              placeholder="Worum geht es in der Gruppe?"
              aria-describedby={beschreibungVon("beschreibung", fehler.beschreibung)}
              className="rounded-lg border-0 bg-muted px-5 py-3 text-base shadow-none"
            />
          </Feld>
          <Feld id="kategorie" label="Kategorie" pflicht fehler={fehler.kategorie}>
            <select
              id="kategorie"
              name="kategorie"
              required
              defaultValue=""
              aria-invalid={Boolean(fehler.kategorie)}
              aria-describedby={beschreibungVon("kategorie", fehler.kategorie)}
              className={`${feldKlassen} w-full appearance-none`}
            >
              <option value="" disabled>
                Bitte wählen
              </option>
              {KATEGORIEN.map((k) => (
                <option key={k} value={k}>
                  {KATEGORIE_NAMEN[k]}
                </option>
              ))}
            </select>
          </Feld>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide">
              Wer darf rein?<span className="text-primary" aria-hidden="true"> *</span>
            </legend>
            <RadioGroup name="sichtbarkeit" defaultValue="offen" className="grid gap-2">
              <Label htmlFor="sichtbarkeit-offen" className="flex items-start gap-3 rounded-lg bg-muted p-3 font-normal">
                <RadioGroupItem id="sichtbarkeit-offen" value="offen" className="mt-0.5" />
                <span>
                  <b className="font-semibold">Offen</b> – alle Mitglieder können direkt beitreten.
                </span>
              </Label>
              <Label htmlFor="sichtbarkeit-privat" className="flex items-start gap-3 rounded-lg bg-muted p-3 font-normal">
                <RadioGroupItem id="sichtbarkeit-privat" value="privat" className="mt-0.5" />
                <span>
                  <b className="font-semibold">Privat</b> – Mitglieder fragen an, Verwalter:innen nehmen an.
                </span>
              </Label>
            </RadioGroup>
          </fieldset>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-xs font-semibold uppercase tracking-wide">
              Gruppenbild <span className="font-normal normal-case text-muted-foreground">(freiwillig)</span>
            </legend>
            <GruppenbildFeld id="neues-gruppenbild" vorschau={wahl?.vorschau ?? null} onWahl={setWahl} onEntfernen={() => setWahl(null)} fehler={fehler.bild} />
          </fieldset>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setOffen(false)
                setWahl(null)
              }}
            >
              Abbrechen
            </Button>
            <Button type="submit" disabled={erstellt}>
              {erstellt ? "Wird erstellt …" : "Erstellen"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
