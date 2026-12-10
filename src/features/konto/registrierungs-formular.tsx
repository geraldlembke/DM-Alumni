"use client"

import * as React from "react"
import Link from "next/link"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { registrieren, type FormularZustand } from "./konto.actions"
import { abgesichert } from "@/lib/server-aktion"
import { registrierungFelder, type RegistrierungFelder } from "./konto.schema"
import { BestaetigungErneutSenden } from "./bestaetigung-erneut-senden"
import { beschreibung, Feld, feldKlassen, Meldung } from "@/components/formular-teile"
import { PasswortFeld } from "./passwort-feld"
import { TurnstileFeld } from "./turnstile-feld"

const HINWEIS_PASSWORT = "Mindestens 8 Zeichen."

export function RegistrierungsFormular() {
  const [zustand, aktion, sendet] = React.useActionState(abgesichert(registrieren), { status: "leer" } as FormularZustand)
  const [botBereit, setBotBereit] = React.useState(false)
  const form = useForm<RegistrierungFelder>({
    resolver: zodResolver(registrierungFelder),
    mode: "onTouched",
    defaultValues: { email: "", passwort: "", nutzungsbedingungen: false as unknown as true },
  })
  const { errors } = form.formState

  // The password is never kept after an answer from the server.
  React.useEffect(() => {
    if (zustand.status !== "leer") form.setValue("passwort", "")
  }, [zustand, form])

  if (zustand.status === "erfolg") {
    return (
      <>
        <Meldung art="erfolg">
          <b>{zustand.meldung}</b> Mit einem Klick darauf ist dein Konto aktiv.
        </Meldung>
        <p className="text-sm text-muted-foreground">Keine Mail bekommen? Schau auch im Spam-Ordner nach.</p>
        <BestaetigungErneutSenden email={zustand.email} />
      </>
    )
  }

  const fehler = (feld: keyof RegistrierungFelder) => errors[feld]?.message ?? zustand.feldFehler?.[feld]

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
      {zustand.status === "fehler" && zustand.meldung && <Meldung art="fehler">{zustand.meldung}</Meldung>}

      <Feld id="email" label="E-Mail" pflicht fehler={fehler("email")}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="z. B. lea.mueller@web.de"
          aria-required
          aria-invalid={Boolean(fehler("email"))}
          aria-describedby={beschreibung("email", fehler("email"))}
          className={feldKlassen}
          {...form.register("email")}
        />
      </Feld>

      <Feld id="passwort" label="Passwort" pflicht hinweis={HINWEIS_PASSWORT} fehler={fehler("passwort")}>
        <PasswortFeld
          id="passwort"
          autoComplete="new-password"
          aria-required
          aria-invalid={Boolean(fehler("passwort"))}
          aria-describedby={beschreibung("passwort", fehler("passwort"), HINWEIS_PASSWORT)}
          {...form.register("passwort")}
        />
      </Feld>

      <div className="grid gap-2">
        <div className="flex items-start gap-3">
          <Controller
            control={form.control}
            name="nutzungsbedingungen"
            render={({ field }) => (
              <Checkbox
                id="nutzungsbedingungen"
                name="nutzungsbedingungen"
                checked={field.value === true}
                onCheckedChange={(wert) => field.onChange(wert === true)}
                onBlur={field.onBlur}
                aria-invalid={Boolean(fehler("nutzungsbedingungen"))}
                aria-describedby={fehler("nutzungsbedingungen") ? "nutzungsbedingungen-fehler" : undefined}
                className="mt-0.5 size-5 border-foreground aria-invalid:border-primary data-[state=checked]:border-primary"
              />
            )}
          />
          <label htmlFor="nutzungsbedingungen" className="text-sm leading-relaxed">
            Ich akzeptiere die{" "}
            <Link href="/nutzungsbedingungen" className="underline underline-offset-4">
              Nutzungsbedingungen
            </Link>
            . Wie wir mit deinen Daten umgehen, steht in der{" "}
            <Link href="/datenschutz" className="underline underline-offset-4">
              Datenschutzerklärung
            </Link>
            .
          </label>
        </div>
        {fehler("nutzungsbedingungen") && (
          <p id="nutzungsbedingungen-fehler" className="pl-8 text-sm font-medium text-primary-hover">
            {fehler("nutzungsbedingungen")}
          </p>
        )}
      </div>

      <TurnstileFeld zuruecksetzen={zustand} onBereit={setBotBereit} />

      <Button type="submit" disabled={sendet || !botBereit} className="justify-self-start">
        {sendet ? "Wird gesendet …" : "Registrieren"}
        <PfeilPunkt />
      </Button>

      <p className="text-sm text-muted-foreground">
        Schon dabei?{" "}
        <Link href="/anmelden" className="font-medium text-foreground underline underline-offset-4">
          Anmelden
        </Link>
      </p>
    </form>
  )
}
