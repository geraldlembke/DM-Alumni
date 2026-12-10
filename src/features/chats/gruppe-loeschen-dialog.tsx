"use client"

import * as React from "react"
import { Meldung } from "@/components/formular-teile"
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
import { Button } from "@/components/ui/button"
import { gruppeLoeschen } from "./chats.actions"
import { sicherAufrufen } from "@/lib/server-aktion"

// AC-26: admins delete a group only after saying so clearly – every message goes for everybody.
export function GruppeLoeschenDialog({ chatId, gruppenName }: { chatId: string; gruppenName: string }) {
  const [offen, setOffen] = React.useState(false)
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [loescht, starten] = React.useTransition()

  function loeschen() {
    setFehler(null)
    starten(async () => {
      // On success the action leads to the overview.
      const antwort = await sicherAufrufen(() => gruppeLoeschen(chatId))
      if (antwort?.status === "fehler") setFehler(antwort.meldung ?? null)
    })
  }

  return (
    <AlertDialog open={offen} onOpenChange={(neu) => !loescht && setOffen(neu)}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" className="justify-self-start">
          Gruppe löschen
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Gruppe endgültig löschen?</AlertDialogTitle>
          <AlertDialogDescription>
            „{gruppenName}“ und alle Nachrichten verschwinden für alle Mitglieder. Das lässt sich nicht rückgängig machen.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {fehler && <Meldung art="fehler">{fehler}</Meldung>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loescht}>Abbrechen</AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={loescht} onClick={loeschen}>
            {loescht ? "Wird gelöscht …" : "Endgültig löschen"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
