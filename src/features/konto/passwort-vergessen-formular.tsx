"use client"

import * as React from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { passwortVergessen, type FormularZustand } from "./konto.actions"
import { abgesichert } from "@/lib/server-aktion"
import { PASSWORT_VERGESSEN_EMAIL_KEY } from "./konto.rules"
import { emailFelder, type EmailFelder } from "./konto.schema"
import { beschreibung, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { TurnstileFeld } from "./turnstile-feld"

export function PasswortVergessenFormular() {
  const [zustand, aktion, sendet] = React.useActionState(abgesichert(passwortVergessen), { status: "leer" } as FormularZustand)
  const [botBereit, setBotBereit] = React.useState(false)
  const form = useForm<EmailFelder>({ resolver: zodResolver(emailFelder), mode: "onTouched", defaultValues: { email: "" } })
  const fehler = form.formState.errors.email?.message ?? zustand.feldFehler?.email

  // Picked up once from a failed login (AC-23), then cleared so it is never reused on a later visit.
  React.useEffect(() => {
    const email = sessionStorage.getItem(PASSWORT_VERGESSEN_EMAIL_KEY)
    if (email) {
      form.setValue("email", email)
      sessionStorage.removeItem(PASSWORT_VERGESSEN_EMAIL_KEY)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form
      method="post"
      noValidate
      className="grid gap-5"
      onSubmit={form.handleSubmit((_, ereignis) => {
        const daten = new FormData(ereignis?.target as HTMLFormElement)
        React.startTransition(() => aktion(daten))
      })}
    >
      <Feld id="email" label="E-Mail" pflicht fehler={fehler}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="z. B. lea.mueller@web.de"
          aria-required
          aria-invalid={Boolean(fehler)}
          aria-describedby={beschreibung("email", fehler)}
          className={feldKlassen}
          {...form.register("email")}
        />
      </Feld>

      <TurnstileFeld zuruecksetzen={zustand} onBereit={setBotBereit} />

      <Button type="submit" disabled={sendet || !botBereit} className="justify-self-start">
        {sendet ? "Wird gesendet …" : "Link senden"}
        <PfeilPunkt />
      </Button>

      {zustand.status !== "leer" && zustand.meldung && (
        <Meldung art={zustand.status === "erfolg" ? "erfolg" : "fehler"}>{zustand.meldung}</Meldung>
      )}

      <Link href="/anmelden" className="justify-self-start text-sm font-medium underline underline-offset-4 hover:text-primary">
        Zurück zur Anmeldung
      </Link>
    </form>
  )
}
