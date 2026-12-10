"use client"

import * as React from "react"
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
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { abmelden } from "@/lib/supabase/abmelden"
import { kontoLoeschenAktion, type FormularZustand } from "./konto.actions"
import { abgesichert } from "@/lib/server-aktion"
import { Meldung } from "@/components/formular-teile"

const kachel = "flex min-h-[190px] flex-col justify-between gap-5 rounded-lg p-6"

export function KontoEinstellungen() {
  const [loeschZustand, loeschen, loescht] = React.useActionState(abgesichert(kontoLoeschenAktion), { status: "leer" } as FormularZustand)

  return (
    <div className="grid gap-4">
      {loeschZustand.status === "fehler" && loeschZustand.meldung && <Meldung art="fehler">{loeschZustand.meldung}</Meldung>}
      <section aria-labelledby="abmelden-titel" className={`${kachel} bg-muted text-foreground`}>
        <div>
          <h2 id="abmelden-titel" className="text-sm font-semibold uppercase">Abmelden</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">Beendet deine Sitzung auf diesem Gerät.</p>
        </div>
        <form action={abmelden} method="POST">
          <Button type="submit" variant="contrast">
            Abmelden
            <PfeilPunkt />
          </Button>
        </form>
      </section>

      {/* AC-20: deleting the account is a quiet text link, not a tile – same confirmation as before (AC-13). */}
      <p className="flex flex-wrap items-baseline gap-x-2 pl-1 text-sm text-muted-foreground">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="link" disabled={loescht} className="text-sm text-muted-foreground">
              Konto löschen
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Konto wirklich löschen?</AlertDialogTitle>
              <AlertDialogDescription>
                Dein Konto, dein Profil und alle deine Daten werden sofort gelöscht. Das lässt sich nicht
                rückgängig machen.
              </AlertDialogDescription>
            </AlertDialogHeader>
            {/* A plain submit button: AlertDialogAction would close the dialog on click and remove the
                form before the browser sends it. The page redirects once the account is gone. */}
            <form action={loeschen} method="POST">
              <AlertDialogFooter>
                <AlertDialogCancel disabled={loescht}>Abbrechen</AlertDialogCancel>
                <Button type="submit" disabled={loescht}>
                  {loescht ? "Wird gelöscht …" : "Endgültig löschen"}
                </Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
        <span>Löscht dein Konto und alle Daten sofort.</span>
      </p>
    </div>
  )
}
