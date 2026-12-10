"use client"

import * as React from "react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { neuesPasswortSetzen, type FormularZustand } from "./konto.actions"
import { abgesichert } from "@/lib/server-aktion"
import { MELDUNGEN } from "./konto.rules"
import { neuesPasswortFelder, type NeuesPasswortFelder } from "./konto.schema"
import { beschreibung, Feld, Meldung } from "@/components/formular-teile"
import { PasswortFeld } from "./passwort-feld"

const HINWEIS = "Mindestens 8 Zeichen."

// Target of the password link from the mail. The link is checked only when the form is sent,
// so mail scanners opening it cannot use it up.
export function NeuesPasswortFormular({ tokenHash }: { tokenHash?: string }) {
  const [zustand, aktion, sendet] = React.useActionState(abgesichert(neuesPasswortSetzen), { status: "leer" } as FormularZustand)
  const form = useForm<NeuesPasswortFelder>({
    resolver: zodResolver(neuesPasswortFelder),
    mode: "onTouched",
    defaultValues: { passwort: "" },
  })
  const fehler = form.formState.errors.passwort?.message ?? zustand.feldFehler?.passwort

  if (!tokenHash || zustand.meldung === MELDUNGEN.linkUngueltig) {
    return (
      <>
        <Meldung art="fehler">
          <b>{MELDUNGEN.linkUngueltig}</b> Fordere einfach einen neuen an.
        </Meldung>
        <Button asChild variant="secondary" className="justify-self-start">
          <Link href="/passwort-vergessen">
            Neuen Link anfordern
            <PfeilPunkt />
          </Link>
        </Button>
      </>
    )
  }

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
      {zustand.status === "fehler" && zustand.meldung && !zustand.feldFehler?.passwort && (
        <Meldung art="fehler">{zustand.meldung}</Meldung>
      )}
      <input type="hidden" name="tokenHash" value={tokenHash} />
      <Feld id="passwort" label="Neues Passwort" pflicht hinweis={HINWEIS} fehler={fehler}>
        <PasswortFeld
          id="passwort"
          autoComplete="new-password"
          aria-required
          aria-invalid={Boolean(fehler)}
          aria-describedby={beschreibung("passwort", fehler, HINWEIS)}
          {...form.register("passwort")}
        />
      </Feld>
      <Button type="submit" disabled={sendet} className="justify-self-start">
        {sendet ? "Wird gespeichert …" : "Passwort speichern"}
        <PfeilPunkt />
      </Button>
    </form>
  )
}
