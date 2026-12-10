"use client"

import * as React from "react"
import { MessageCircle } from "lucide-react"
import { Meldung } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { einzelchatOeffnen } from "@/features/chats/chats.actions"
import { ProfilKarte } from "@/features/profil/profil-karte"
import type { Mitglied } from "./mitglieder.rules"
import { sicherAufrufen } from "@/lib/server-aktion"

// AC-6, AC-7, EC-3: a member's profile (only released fields) with "Nachricht schreiben".
export function MitgliedDialog({ mitglied, ichId, onSchliessen }: { mitglied: Mitglied | null; ichId: string; onSchliessen: () => void }) {
  const [oeffnet, starten] = React.useTransition()
  const [fehler, setFehler] = React.useState<string | null>(null)
  const name = mitglied ? `${mitglied.vorname} ${mitglied.nachname}` : ""

  function schreiben() {
    if (!mitglied) return
    setFehler(null)
    starten(async () => {
      const antwort = await sicherAufrufen(() => einzelchatOeffnen(mitglied.id))
      if (antwort?.status === "fehler") setFehler(antwort.meldung ?? null)
    })
  }

  return (
    <Dialog open={Boolean(mitglied)} onOpenChange={(offen) => !offen && onSchliessen()}>
      <DialogContent className="max-h-[90vh] max-w-[min(94vw,820px)] overflow-y-auto">
        <DialogTitle className="sr-only">Profil von {name}</DialogTitle>
        <DialogDescription className="sr-only">Was {name} für Mitglieder freigegeben hat.</DialogDescription>
        {mitglied && (
          <>
            <ProfilKarte
              profil={{
                vorname: mitglied.vorname,
                nachname: mitglied.nachname,
                studiengang: mitglied.studiengang,
                anfangsjahr: mitglied.anfangsjahr,
                beruf: mitglied.beruf,
                stadt: mitglied.stadt,
                kurzvorstellung: mitglied.kurzvorstellung,
                interessen: mitglied.interessen,
                linkedin: mitglied.linkedin,
                instagram: mitglied.instagram,
                fotoPfad: null,
              }}
              fotoAdresse={mitglied.fotoAdresse}
              beimVerlassen={onSchliessen}
            />
            {fehler && <Meldung art="fehler">{fehler}</Meldung>}
            {mitglied.id !== ichId && (
              <Button type="button" onClick={schreiben} disabled={oeffnet} className="justify-self-start">
                <MessageCircle aria-hidden="true" className="size-4" />
                {oeffnet ? "Chat wird geöffnet …" : "Nachricht schreiben"}
              </Button>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
