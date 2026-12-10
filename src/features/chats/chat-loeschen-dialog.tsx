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
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { chatLoeschen } from "./chats.actions"
import { sicherAufrufen } from "@/lib/server-aktion"

// AC-32: deleting a direct chat removes it for the member only – the question says so before anything happens.
export function ChatLoeschenDialog({
  offen,
  onOffen,
  chatId,
  partnerName,
}: {
  offen: boolean
  onOffen: (offen: boolean) => void
  chatId: string
  partnerName: string
}) {
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [loescht, starten] = React.useTransition()

  function loeschen() {
    setFehler(null)
    starten(async () => {
      // On success the action leads to the chat list.
      const antwort = await sicherAufrufen(() => chatLoeschen(chatId))
      if (antwort?.status === "fehler") setFehler(antwort.meldung ?? null)
    })
  }

  return (
    <AlertDialog open={offen} onOpenChange={(neu) => !loescht && onOffen(neu)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Chat löschen?</AlertDialogTitle>
          <AlertDialogDescription>
            Der Verlauf verschwindet nur bei dir. {partnerName} behält ihn. Schreibt ihr euch wieder, siehst du nur die neuen Nachrichten.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {fehler && <Meldung art="fehler">{fehler}</Meldung>}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loescht}>Abbrechen</AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={loescht} onClick={loeschen}>
            {loescht ? "Wird gelöscht …" : "Chat löschen"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
