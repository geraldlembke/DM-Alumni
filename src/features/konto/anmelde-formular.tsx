"use client"

import * as React from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { anmelden, type FormularZustand } from "./konto.actions"
import { abgesichert } from "@/lib/server-aktion"
import { PASSWORT_VERGESSEN_EMAIL_KEY } from "./konto.rules"
import { anmeldungFelder, type AnmeldungFelder } from "./konto.schema"
import { BestaetigungErneutSenden } from "./bestaetigung-erneut-senden"
import { beschreibung, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { PasswortFeld } from "./passwort-feld"
import { TurnstileFeld } from "./turnstile-feld"

export function AnmeldeFormular({ weiter }: { weiter?: string }) {
  const [zustand, aktion, sendet] = React.useActionState(abgesichert(anmelden), { status: "leer" } as FormularZustand)
  const [botBereit, setBotBereit] = React.useState(false)
  const form = useForm<AnmeldungFelder>({
    resolver: zodResolver(anmeldungFelder),
    mode: "onTouched",
    defaultValues: { email: "", passwort: "" },
  })
  const { errors } = form.formState

  React.useEffect(() => {
    if (zustand.status !== "leer") form.setValue("passwort", "")
  }, [zustand, form])

  const fehler = (feld: keyof AnmeldungFelder) => errors[feld]?.message ?? zustand.feldFehler?.[feld]

  return (
    <>
      <form
        method="post"
        noValidate
        className="grid gap-5"
        onSubmit={form.handleSubmit((_, ereignis) => {
          const daten = new FormData(ereignis?.target as HTMLFormElement)
          React.startTransition(() => aktion(daten))
        })}
      >
        {zustand.status === "fehler" && zustand.meldung && (
          <Meldung art={zustand.nichtBestaetigt ? "info" : "fehler"}>{zustand.meldung}</Meldung>
        )}

        {weiter && <input type="hidden" name="weiter" value={weiter} />}

        <Feld id="email" label="E-Mail" fehler={fehler("email")}>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="z. B. lea.mueller@web.de"
            aria-invalid={Boolean(fehler("email"))}
            aria-describedby={beschreibung("email", fehler("email"))}
            className={feldKlassen}
            {...form.register("email")}
          />
        </Feld>

        <Feld id="passwort" label="Passwort" fehler={fehler("passwort")}>
          <PasswortFeld
            id="passwort"
            autoComplete="current-password"
            aria-invalid={Boolean(fehler("passwort"))}
            aria-describedby={beschreibung("passwort", fehler("passwort"))}
            {...form.register("passwort")}
          />
        </Feld>

        <Link
          href="/passwort-vergessen"
          onClick={() => {
            const email = form.getValues("email")
            if (email) sessionStorage.setItem(PASSWORT_VERGESSEN_EMAIL_KEY, email)
          }}
          className="justify-self-start text-sm font-medium underline underline-offset-4 hover:text-primary"
        >
          Passwort vergessen?
        </Link>

        <TurnstileFeld zuruecksetzen={zustand} onBereit={setBotBereit} />

        <Button type="submit" disabled={sendet || !botBereit} className="justify-self-start">
          {sendet ? "Wird angemeldet …" : "Anmelden"}
          <PfeilPunkt />
        </Button>

        <p className="text-sm text-muted-foreground">
          Noch kein Konto?{" "}
          <Link href="/registrieren" className="font-medium text-foreground underline underline-offset-4">
            Registrieren
          </Link>
        </p>
      </form>

      {zustand.nichtBestaetigt && (
        <BestaetigungErneutSenden email={zustand.email} knopf="Bestätigungslink erneut senden" />
      )}
    </>
  )
}
