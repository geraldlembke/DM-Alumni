"use client"

import * as React from "react"
import { toast } from "sonner"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { weiterwerfen } from "@/lib/server-aktion"
import { cn } from "@/lib/utils"
import { MitgliedDialog } from "./mitglied-dialog"
import { mitgliedProfilLaden } from "./mitglieder.actions"
import type { Mitglied } from "./mitglieder.rules"

export type PersonKurz = { id: string | null; name: string; fotoAdresse: string | null }

function initialenVon(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => t.charAt(0))
    .join("")
    .toUpperCase()
}

// PROJ-7 AC-31, AC-40, EC-15, EC-16: a name and/or photo that opens the member's profile – hover and focus
// underline the name and ring the photo. The profile is only loaded on click. Without an id
// ("Ehemaliges Mitglied") it is plain text.
export function MitgliedLink({
  person,
  ichId,
  anzeige = "beides",
  className,
}: {
  person: PersonKurz
  ichId: string
  anzeige?: "bild" | "name" | "beides"
  className?: string
}) {
  const [mitglied, setMitglied] = React.useState<Mitglied | null>(null)
  const [weg, setWeg] = React.useState(false)
  const [laedt, starten] = React.useTransition()

  const inhalt = (
    <>
      {anzeige !== "name" && (
        <ProfilAvatar
          fotoAdresse={person.fotoAdresse}
          initialen={initialenVon(person.name)}
          name=""
          className="ring-offset-2 ring-offset-background transition-shadow group-hover:ring-2 group-hover:ring-primary group-focus-visible:ring-2 group-focus-visible:ring-primary"
        />
      )}
      {anzeige !== "bild" && (
        <span className="truncate underline-offset-2 group-hover:underline group-focus-visible:underline">{person.name}</span>
      )}
    </>
  )

  if (!person.id) return <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>{inhalt}</span>

  function oeffnen() {
    const id = person.id
    if (!id) return
    starten(async () => {
      try {
        const geladen = await mitgliedProfilLaden(id)
        if (geladen) setMitglied(geladen)
        else setWeg(true)
      } catch (fehler) {
        // A failed request (offline, expired session) must not tear down the page around the link.
        weiterwerfen(fehler)
        toast.error("Keine Verbindung – das Profil konnte nicht geladen werden. Bitte versuch es noch einmal.")
      }
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={oeffnen}
        disabled={laedt}
        aria-busy={laedt}
        title={`Profil von ${person.name} ansehen`}
        className={cn(
          "group inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70",
          className
        )}
      >
        {inhalt}
      </button>
      {laedt && (
        <span role="status" className="sr-only">
          Profil wird geladen …
        </span>
      )}
      <MitgliedDialog mitglied={mitglied} ichId={ichId} onSchliessen={() => setMitglied(null)} />
      <Dialog open={weg} onOpenChange={setWeg}>
        <DialogContent>
          <DialogTitle className="pr-12">Profil nicht verfügbar</DialogTitle>
          <DialogDescription>Dieses Profil ist nicht mehr verfügbar.</DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  )
}
