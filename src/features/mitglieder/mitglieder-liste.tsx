"use client"

import * as React from "react"
import { MapPin } from "lucide-react"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Button } from "@/components/ui/button"
import { MitgliedDialog } from "./mitglied-dialog"
import { SEITE, type Mitglied } from "./mitglieder.rules"

// AC-1, AC-9: the filtered members, 20 at a time; a click opens the profile (AC-6).
export function MitgliederListe({ mitglieder, ichId }: { mitglieder: Mitglied[]; ichId: string }) {
  const [anzahl, setAnzahl] = React.useState(SEITE)
  const [offen, setOffen] = React.useState<Mitglied | null>(null)
  const sichtbar = mitglieder.slice(0, anzahl)
  const uebrig = mitglieder.length - sichtbar.length

  return (
    <>
      <ul aria-label="Mitglieder" className="grid gap-1">
        {sichtbar.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => setOffen(m)}
              className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg p-2.5 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ProfilAvatar
                fotoAdresse={m.fotoAdresse}
                initialen={`${m.vorname.charAt(0)}${m.nachname.charAt(0)}`.toUpperCase()}
                name=""
              />
              <span className="min-w-0">
                <span className="block truncate font-semibold">
                  {m.vorname} {m.nachname}
                  {m.id === ichId && (
                    <>
                      {" "}
                      <span className="font-normal text-muted-foreground">(du)</span>
                    </>
                  )}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {m.studiengang} · Jahrgang {m.anfangsjahr}
                </span>
                {m.stadt && (
                  <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin aria-hidden="true" className="size-3 shrink-0" />
                    {m.stadt}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {uebrig > 0 && (
        <Button type="button" variant="outline" size="sm" className="mt-3 justify-self-center" onClick={() => setAnzahl((a) => a + SEITE)}>
          Weitere anzeigen ({uebrig} übrig)
        </Button>
      )}
      <MitgliedDialog mitglied={offen} ichId={ichId} onSchliessen={() => setOffen(null)} />
    </>
  )
}
