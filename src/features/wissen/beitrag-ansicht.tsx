"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, Pencil, Trash2 } from "lucide-react"
import { Meldung } from "@/components/formular-teile"
import { ProfilAvatar } from "@/components/profil-avatar"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MitgliedDialog } from "@/features/mitglieder/mitglied-dialog"
import type { Mitglied } from "@/features/mitglieder/mitglieder.rules"
import { autorName } from "./beitrags-liste"
import { DokumentAnzeige } from "./dokument-anzeige"
import { FormatierterText } from "./formatierter-text"
import { beitragLoeschen } from "./wissen.actions"
import type { Beitrag } from "./wissen.data"
import { datum, THEMA_NAMEN } from "./wissen.rules"
import { sicherAufrufen } from "@/lib/server-aktion"

// AC-3, AC-6, AC-13, EC-2: one post; the author can edit or delete it, everybody can open the author's profile.
export function BeitragAnsicht({ beitrag, ichId }: { beitrag: Beitrag; ichId: string }) {
  const [profil, setProfil] = React.useState<Mitglied | null>(null)
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [loescht, starten] = React.useTransition()
  const meiner = beitrag.autorId === ichId

  function loeschen() {
    setFehler(null)
    starten(async () => {
      const antwort = await sicherAufrufen(() => beitragLoeschen(beitrag.id))
      if (antwort?.status === "fehler") setFehler(antwort.meldung ?? null)
    })
  }

  return (
    <article className="mx-auto grid max-w-[68ch] gap-6 pb-24 pt-8">
      <Link href="/dashboard/beitraege" className="inline-flex items-center gap-2 justify-self-start text-sm font-medium hover:text-primary">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Zurück zu den Beiträgen
      </Link>
      <header className="grid gap-4">
        <Badge variant="neu" className="justify-self-start border-accent bg-accent text-accent-foreground">
          {THEMA_NAMEN[beitrag.thema]}
        </Badge>
        <h1 className="display break-words text-[clamp(40px,7vw,72px)]">{beitrag.titel}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {beitrag.autor ? (
            <button
              type="button"
              onClick={() => setProfil(beitrag.autor)}
              className="flex items-center gap-2 rounded-full pr-2 font-medium text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ProfilAvatar
                fotoAdresse={beitrag.autor.fotoAdresse}
                initialen={`${beitrag.autor.vorname.charAt(0)}${beitrag.autor.nachname.charAt(0)}`}
                name=""
                className="size-8"
              />
              {autorName(beitrag)}
            </button>
          ) : (
            <span className="font-medium text-foreground">{autorName(beitrag)}</span>
          )}
          <time dateTime={beitrag.erstelltAm}>{datum(beitrag.erstelltAm)}</time>
          {beitrag.bearbeitetAm && <span>· bearbeitet</span>}
        </div>
      </header>

      {beitrag.inhalt ? <DokumentAnzeige dokument={beitrag.inhalt} /> : <FormatierterText text={beitrag.text} />}

      {meiner && (
        <footer className="flex flex-wrap gap-2 border-t border-border pt-6">
          {fehler && <Meldung art="fehler">{fehler}</Meldung>}
          <Button asChild variant="outline">
            <Link href={`/dashboard/beitraege/${beitrag.id}/bearbeiten`}>
              <Pencil aria-hidden="true" className="size-4" />
              Bearbeiten
            </Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="outline">
                <Trash2 aria-hidden="true" className="size-4" />
                Löschen
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Beitrag wirklich löschen?</AlertDialogTitle>
                <AlertDialogDescription>„{beitrag.titel}“ ist danach für alle weg. Das lässt sich nicht rückgängig machen.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Behalten</AlertDialogCancel>
                {/* A plain button: AlertDialogAction would close the dialog before the action runs. */}
                <Button type="button" onClick={loeschen} disabled={loescht}>
                  {loescht ? "Wird gelöscht …" : "Löschen"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </footer>
      )}

      <MitgliedDialog mitglied={profil} ichId={ichId} onSchliessen={() => setProfil(null)} />
    </article>
  )
}
