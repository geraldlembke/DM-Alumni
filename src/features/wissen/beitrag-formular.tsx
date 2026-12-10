"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { JSONContent } from "@tiptap/react"
import { beschreibung, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { abgesichert } from "@/lib/server-aktion"
import { cn } from "@/lib/utils"
import { BeitragEditor } from "./beitrag-editor"
import { beitragsbilderVerwerfen, beitragSpeichern, type WissenZustand } from "./wissen.actions"
import type { Dokument } from "./wissen.dokument.rules"
import { markdownAlsDokument, THEMA_NAMEN } from "./wissen.rules"
import { MAX_TEXT, THEMEN, type Thema } from "./wissen.schema"

const HINWEIS_TEXT = "Formatieren mit den Knöpfen oben oder Tastenkürzeln wie Strg/Cmd + B."

// AC-4, AC-5, AC-10 to AC-12, AC-14, EC-1, EC-4, EC-5, EC-7: write or edit a post in the editor.
// The form keeps everything on any error; the client id makes a double submit one post.
export function BeitragFormular({
  beitrag,
}: {
  beitrag?: { id: string; titel: string; thema: Thema; text: string; inhalt: Dokument | null }
}) {
  const router = useRouter()
  const [zustand, speichern, speichert] = React.useActionState(abgesichert(beitragSpeichern.bind(null, beitrag?.id ?? null)), { status: "leer" } as WissenZustand)
  const start = React.useMemo<JSONContent>(
    () => (beitrag?.inhalt as JSONContent | undefined) ?? (beitrag ? (markdownAlsDokument(beitrag.text) as JSONContent) : { type: "doc", content: [] }),
    [beitrag]
  )
  const [titel, setTitel] = React.useState(beitrag?.titel ?? "")
  const [thema, setThema] = React.useState<string>(beitrag?.thema ?? "")
  const [dokument, setDokument] = React.useState<JSONContent>(start)
  const [textLaenge, setTextLaenge] = React.useState((beitrag?.text ?? "").length)
  const [textGeaendert, setTextGeaendert] = React.useState(false)
  const [clientId] = React.useState(() => crypto.randomUUID())
  const [fragen, setFragen] = React.useState(false)
  const fehler = zustand.feldFehler ?? {}
  const geaendert = textGeaendert || titel !== (beitrag?.titel ?? "") || thema !== (beitrag?.thema ?? "")
  const zurueck = beitrag ? `/dashboard/beitraege/${beitrag.id}` : "/dashboard/beitraege"

  function verwerfen() {
    // EC-7: images uploaded for this unsaved text are removed again; saved ones stay.
    void beitragsbilderVerwerfen()
    router.push(zurueck)
  }

  return (
    <form action={speichern} noValidate className="grid gap-6">
      <input type="hidden" name="clientId" value={clientId} />
      <input type="hidden" name="inhalt" value={JSON.stringify(dokument)} />
      {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
      <p className="text-sm text-muted-foreground">
        Pflichtfelder sind mit <span className="text-primary">*</span> markiert.
      </p>

      <Feld id="titel" label="Titel" pflicht fehler={fehler.titel}>
        <Input
          id="titel"
          name="titel"
          value={titel}
          maxLength={120}
          onChange={(e) => setTitel(e.target.value)}
          placeholder="z. B. Mein Weg vom Praxissemester in die Agentur"
          aria-required
          aria-invalid={Boolean(fehler.titel)}
          aria-describedby={beschreibung("titel", fehler.titel)}
          className={feldKlassen}
        />
      </Feld>

      <Feld id="thema" label="Thema" pflicht fehler={fehler.thema}>
        <select
          id="thema"
          name="thema"
          value={thema}
          onChange={(e) => setThema(e.target.value)}
          aria-required
          aria-invalid={Boolean(fehler.thema)}
          aria-describedby={beschreibung("thema", fehler.thema)}
          className={`${feldKlassen} w-full appearance-none`}
        >
          <option value="" disabled>
            Bitte wählen
          </option>
          {THEMEN.map((t) => (
            <option key={t} value={t}>
              {THEMA_NAMEN[t]}
            </option>
          ))}
        </select>
      </Feld>

      <div className="grid gap-2">
        <span id="text-label" className="text-xs font-semibold uppercase tracking-wide">
          Text<span className="text-primary" aria-hidden="true"> *</span>
        </span>
        <BeitragEditor
          inhalt={start}
          onChange={(dok, text) => {
            setDokument(dok)
            setTextLaenge(text.trim().length)
            setTextGeaendert(true)
          }}
          ungueltig={Boolean(fehler.text)}
          beschriebenVon={cn(beschreibung("text", fehler.text, HINWEIS_TEXT), "text-zaehler")}
        />
        {fehler.text ? (
          <p id="text-fehler" className="pl-5 text-sm font-medium text-primary-hover">
            {fehler.text}
          </p>
        ) : (
          <p id="text-hinweis" className="pl-5 text-sm text-muted-foreground">
            {HINWEIS_TEXT}
          </p>
        )}
        {/* EC-4 */}
        <p id="text-zaehler" aria-live="polite" className={cn("pl-5 text-xs", textLaenge > MAX_TEXT ? "font-semibold text-primary-hover" : "text-muted-foreground", textLaenge < 9000 && "sr-only")}>
          {textLaenge.toLocaleString("de-DE")} / {MAX_TEXT.toLocaleString("de-DE")} Zeichen
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={speichert}>
          {speichert ? "Wird gespeichert …" : beitrag ? "Speichern" : "Veröffentlichen"}
          <PfeilPunkt />
        </Button>
        <Button type="button" variant="outline" onClick={() => (geaendert ? setFragen(true) : verwerfen())}>
          Abbrechen
        </Button>
      </div>

      <AlertDialog open={fragen} onOpenChange={setFragen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Änderungen verwerfen?</AlertDialogTitle>
            <AlertDialogDescription>Was du geschrieben hast, wird nicht gespeichert. Neu hochgeladene Bilder werden wieder gelöscht.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Weiter schreiben</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Link
                href={zurueck}
                onClick={(e) => {
                  e.preventDefault()
                  verwerfen()
                }}
              >
                Verwerfen
              </Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  )
}
