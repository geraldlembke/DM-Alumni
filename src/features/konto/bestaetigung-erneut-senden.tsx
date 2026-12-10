"use client"

import * as React from "react"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { bestaetigungErneutSenden, type FormularZustand } from "./konto.actions"
import { abgesichert } from "@/lib/server-aktion"
import { Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { TurnstileFeld } from "./turnstile-feld"

// "Send the confirmation link again" – used after sign-up, for unconfirmed logins (AC-17) and for
// expired links (AC-4). With a known address the field is hidden; otherwise the member types it.
export function BestaetigungErneutSenden({ email, knopf = "Erneut senden" }: { email?: string; knopf?: string }) {
  const [zustand, aktion, sendet] = React.useActionState(abgesichert(bestaetigungErneutSenden), { status: "leer" } as FormularZustand)
  const [botBereit, setBotBereit] = React.useState(false)

  return (
    <form action={aktion} method="POST" className="grid gap-4">
      {email ? (
        <input type="hidden" name="email" value={email} />
      ) : (
        <Feld id="erneut-email" label="E-Mail" pflicht fehler={zustand.feldFehler?.email}>
          <Input
            id="erneut-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="z. B. lea.mueller@web.de"
            defaultValue={zustand.email}
            required
            className={feldKlassen}
          />
        </Feld>
      )}
      <TurnstileFeld zuruecksetzen={zustand} onBereit={setBotBereit} />
      <Button type="submit" variant="secondary" disabled={sendet || !botBereit} className="justify-self-start">
        {sendet ? "Wird gesendet …" : knopf}
        <PfeilPunkt />
      </Button>
      {zustand.status !== "leer" && zustand.meldung && (
        <Meldung art={zustand.status === "erfolg" ? "erfolg" : "fehler"}>{zustand.meldung}</Meldung>
      )}
    </form>
  )
}
