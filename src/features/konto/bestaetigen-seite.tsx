"use client"

import * as React from "react"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { adresseBestaetigen, type FormularZustand } from "./konto.actions"
import { abgesichert } from "@/lib/server-aktion"
import { MELDUNGEN } from "./konto.rules"
import { BestaetigungErneutSenden } from "./bestaetigung-erneut-senden"
import { Meldung } from "@/components/formular-teile"

// Target of the confirmation link. Only the button (POST) confirms the address (AC-2), so a mail
// scanner opening the link cannot use it up. Expired or used links offer a new one (AC-4).
export function BestaetigenSeite({ tokenHash }: { tokenHash?: string }) {
  const [zustand, aktion, sendet] = React.useActionState(abgesichert(adresseBestaetigen), { status: "leer" } as FormularZustand)

  if (!tokenHash || zustand.meldung === MELDUNGEN.linkUngueltig) {
    return (
      <>
        <Meldung art="fehler">
          <b>{MELDUNGEN.linkUngueltig}</b> Fordere einfach einen neuen an.
        </Meldung>
        <BestaetigungErneutSenden knopf="Neuen Link senden" />
      </>
    )
  }

  return (
    <form action={aktion} method="POST" className="grid gap-5">
      <p>Ein Klick, und dein Konto bei digital.connect ist aktiv.</p>
      <input type="hidden" name="tokenHash" value={tokenHash} />
      <Button type="submit" disabled={sendet} className="justify-self-start">
        {sendet ? "Wird bestätigt …" : "E-Mail bestätigen"}
        <PfeilPunkt />
      </Button>
      {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}
    </form>
  )
}
