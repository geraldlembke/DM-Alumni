"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Settings } from "lucide-react"
import { beschreibung as beschreibungVon, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import { MitgliedLink } from "@/features/mitglieder/mitglied-link"
import { anfrageBeantworten, gruppeBearbeiten, gruppenbildEntfernen, gruppenbildSpeichern, type ChatZustand } from "./chats.actions"
import type { Verwaltung } from "./chats.data"
import { KATEGORIE_NAMEN } from "./chats.rules"
import { KATEGORIEN, type Kategorie } from "./chats.schema"
import { GruppeLoeschenDialog } from "./gruppe-loeschen-dialog"
import { GruppenbildFeld, wahlAnhaengen } from "./gruppenbild-feld"
import { abgesichert, sicherAufrufen } from "@/lib/server-aktion"

// AC-20, AC-22, AC-26, AC-27, AC-31, EC-11: for admins – requests, group image, name/description/category,
// deleting the group. Members and "Zum Verwalter machen" are in the member list (AC-25).
export function GruppenVerwaltung({
  chatId,
  gruppe,
  verwaltung,
  ichId,
}: {
  chatId: string
  gruppe: { name: string; beschreibung: string | null; kategorie: Kategorie; bildAdresse: string | null }
  verwaltung: Verwaltung
  ichId: string
}) {
  const router = useRouter()
  const [laeuft, starten] = React.useTransition()
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [zustand, speichern, speichert] = React.useActionState(abgesichert(gruppeBearbeiten.bind(null, chatId)), { status: "leer" } as ChatZustand)
  const feldFehler = zustand.feldFehler ?? {}

  // BUG-5: onSubmit instead of action={} – React resets a form after every action, which put the old
  // values back after a server error and threw away what was typed.
  function absenden(ereignis: React.FormEvent<HTMLFormElement>) {
    ereignis.preventDefault()
    const daten = new FormData(ereignis.currentTarget)
    React.startTransition(() => speichern(daten))
  }

  const [bild, setBild] = React.useState<{ vorschau: string | null; fehler?: string; meldung?: string }>({ vorschau: gruppe.bildAdresse })

  function aufruf(aktion: () => Promise<ChatZustand>) {
    setFehler(null)
    starten(async () => {
      const antwort = await sicherAufrufen(aktion)
      if (antwort.status === "fehler") setFehler(antwort.meldung ?? null)
      router.refresh()
    })
  }

  // AC-27, AC-30, EC-14: saved right away; on failure the previous image stays.
  function bildAendern(aktion: () => Promise<ChatZustand>, vorschau: string | null) {
    const vorher = bild.vorschau
    setBild({ vorschau })
    starten(async () => {
      const antwort = await sicherAufrufen(aktion)
      if (antwort.status === "fehler") setBild({ vorschau: vorher, fehler: antwort.feldFehler?.bild ?? antwort.meldung })
      else setBild({ vorschau, meldung: antwort.meldung })
      router.refresh()
    })
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          aria-label={`Gruppe verwalten${verwaltung.anfragen.length ? `, ${verwaltung.anfragen.length} offene Anfragen` : ""}`}
        >
          <Settings aria-hidden="true" className="size-4" />
          <span className="hidden sm:inline">Gruppe verwalten</span>
          {verwaltung.anfragen.length > 0 && (
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {verwaltung.anfragen.length}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="grid w-full content-start gap-6 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Gruppe verwalten</SheetTitle>
          <SheetDescription>Anfragen beantworten, Gruppenbild und Angaben ändern oder die Gruppe löschen.</SheetDescription>
        </SheetHeader>

        {fehler && <Meldung art="fehler">{fehler}</Meldung>}

        <section aria-labelledby="anfragen-titel" className="grid gap-2">
          <h3 id="anfragen-titel" className="text-xs font-semibold uppercase tracking-wide">
            Anfragen ({verwaltung.anfragen.length})
          </h3>
          {verwaltung.anfragen.length === 0 ? (
            <p className="text-sm text-muted-foreground">Gerade keine offenen Anfragen.</p>
          ) : (
            <ul className="grid gap-2">
              {verwaltung.anfragen.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-muted p-2.5">
                  <MitgliedLink person={p} ichId={ichId} className="flex-1 text-sm font-semibold" />
                  <Button type="button" size="sm" disabled={laeuft} aria-label={`Annehmen (${p.name})`} onClick={() => aufruf(() => anfrageBeantworten(chatId, p.id, true))}>
                    Annehmen
                  </Button>
                  <Button type="button" size="sm" variant="outline" disabled={laeuft} aria-label={`Ablehnen (${p.name})`} onClick={() => aufruf(() => anfrageBeantworten(chatId, p.id, false))}>
                    Ablehnen
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="bild-titel" className="grid gap-2">
          <h3 id="bild-titel" className="text-xs font-semibold uppercase tracking-wide">
            Gruppenbild
          </h3>
          {bild.meldung && <Meldung art="erfolg">{bild.meldung}</Meldung>}
          <GruppenbildFeld
            id="gruppenbild"
            vorschau={bild.vorschau}
            beschaeftigt={laeuft}
            fehler={bild.fehler}
            onWahl={(wahl) => {
              const daten = new FormData()
              wahlAnhaengen(daten, wahl)
              bildAendern(() => gruppenbildSpeichern(chatId, { status: "leer" }, daten), wahl.vorschau)
            }}
            onEntfernen={() => bildAendern(() => gruppenbildEntfernen(chatId), null)}
          />
        </section>

        <section aria-labelledby="bearbeiten-titel" className="grid gap-3">
          <h3 id="bearbeiten-titel" className="text-xs font-semibold uppercase tracking-wide">
            Gruppe bearbeiten
          </h3>
          <form method="post" onSubmit={absenden} className="grid gap-4">
            {zustand.status === "erfolg" && <Meldung art="erfolg">{zustand.meldung}</Meldung>}
            {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
            <Feld id="g-name" label="Gruppenname" pflicht fehler={feldFehler.name}>
              <Input id="g-name" name="name" defaultValue={gruppe.name} required minLength={3} maxLength={60} aria-describedby={beschreibungVon("g-name", feldFehler.name)} className={feldKlassen} />
            </Feld>
            <Feld id="g-beschreibung" label="Beschreibung" fehler={feldFehler.beschreibung}>
              <Textarea id="g-beschreibung" name="beschreibung" rows={3} maxLength={300} defaultValue={gruppe.beschreibung ?? ""} className="rounded-lg border-0 bg-muted px-5 py-3 shadow-none" />
            </Feld>
            <Feld id="g-kategorie" label="Kategorie" pflicht fehler={feldFehler.kategorie}>
              <select id="g-kategorie" name="kategorie" defaultValue={gruppe.kategorie} className={`${feldKlassen} w-full appearance-none`}>
                {KATEGORIEN.map((k) => (
                  <option key={k} value={k}>
                    {KATEGORIE_NAMEN[k]}
                  </option>
                ))}
              </select>
            </Feld>
            <Button type="submit" disabled={speichert} className="justify-self-start">
              {speichert ? "Wird gespeichert …" : "Speichern"}
            </Button>
          </form>
        </section>

        <section aria-labelledby="gefahr-titel" className="grid gap-2 rounded-lg border border-primary p-4">
          <h3 id="gefahr-titel" className="text-xs font-semibold uppercase tracking-wide text-primary-hover">
            Gruppe löschen
          </h3>
          <p className="text-sm text-muted-foreground">Löscht die Gruppe mit allen Nachrichten für alle Mitglieder.</p>
          <GruppeLoeschenDialog chatId={chatId} gruppenName={gruppe.name} />
        </section>
      </SheetContent>
    </Sheet>
  )
}
