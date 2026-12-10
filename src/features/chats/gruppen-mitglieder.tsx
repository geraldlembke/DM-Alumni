"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Meldung } from "@/components/formular-teile"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { MitgliedLink } from "@/features/mitglieder/mitglied-link"
import { sicherAufrufen } from "@/lib/server-aktion"
import { zumVerwalterMachen } from "./chats.actions"
import type { Teilnehmer } from "./chats.data"

// AC-25, AC-22, AC-31: everyone in the group, admins first; names open the profile. Admins can make
// others admins right here. AC-11 (BUG-3): every other person can be reported from here.
export function GruppenMitglieder({
  chatId,
  teilnehmer,
  ichId,
  ichBinVerwalter,
  offen,
  onOffen,
  onMelden,
}: {
  chatId: string
  teilnehmer: Teilnehmer[]
  ichId: string
  ichBinVerwalter: boolean
  offen: boolean
  onOffen: (offen: boolean) => void
  onMelden?: (person: Teilnehmer) => void
}) {
  const router = useRouter()
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [laeuft, starten] = React.useTransition()

  function befoerdern(profilId: string) {
    setFehler(null)
    starten(async () => {
      const antwort = await sicherAufrufen(() => zumVerwalterMachen(chatId, profilId))
      if (antwort.status === "fehler") setFehler(antwort.meldung ?? null)
      router.refresh()
    })
  }

  return (
    <Sheet open={offen} onOpenChange={onOffen}>
      <SheetContent className="grid w-full content-start gap-4 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Mitglieder ({teilnehmer.length})</SheetTitle>
          <SheetDescription>
            Wer in dieser Gruppe ist. Klick auf einen Namen, um das Profil zu sehen.
            {onMelden && " Stört dich jemand, kannst du die Person hier vertraulich melden."}
          </SheetDescription>
        </SheetHeader>
        {fehler && <Meldung art="fehler">{fehler}</Meldung>}
        <ul className="grid gap-1">
          {teilnehmer.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg p-2">
              <MitgliedLink person={p} ichId={ichId} className="flex-1 text-sm font-semibold" />
              {p.id === ichId && <span className="text-xs text-muted-foreground">(du)</span>}
              {p.verwalter && <Badge variant="secondary">Verwalter</Badge>}
              {ichBinVerwalter && !p.verwalter && (
                <Button type="button" size="sm" variant="outline" disabled={laeuft} aria-label={`Zum Verwalter machen (${p.name})`} onClick={() => befoerdern(p.id)}>
                  Zum Verwalter machen
                </Button>
              )}
              {onMelden && p.id !== ichId && (
                <Button type="button" size="sm" variant="ghost" aria-label={`${p.name} melden`} onClick={() => onMelden(p)}>
                  Melden
                </Button>
              )}
            </li>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  )
}
