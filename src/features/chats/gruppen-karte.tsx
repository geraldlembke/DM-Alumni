"use client"

import * as React from "react"
import Link from "next/link"
import { Briefcase, GraduationCap, Lock, MapPin, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { sicherAufrufen } from "@/lib/server-aktion"
import { cn } from "@/lib/utils"
import { gruppeBeitreten } from "./chats.actions"
import { KATEGORIE_NAMEN, knopfFuerGruppe, mitgliederText, type GruppeKurz } from "./chats.rules"
import type { Kategorie } from "./chats.schema"

// Without a group image the card shows a category area with an icon (AC-27). No black surfaces
// (design guide, BUG-26): grey, soft red, white with a rule, image grey – each category its own.
const KATEGORIE_BILD: Record<Kategorie, { icon: typeof Star; flaeche: string; farbe: string }> = {
  studium: { icon: GraduationCap, flaeche: "bg-muted", farbe: "text-foreground" },
  karriere: { icon: Briefcase, flaeche: "bg-accent", farbe: "text-primary" },
  regionen: { icon: MapPin, flaeche: "border-b border-border bg-background", farbe: "text-primary" },
  interessen: { icon: Star, flaeche: "bg-grau", farbe: "text-white" },
}

// AC-17, AC-19, AC-20: one group with the button that fits the member's status.
export function GruppenKarte({ gruppe, onHinweis }: { gruppe: GruppeKurz; onHinweis: (text: string) => void }) {
  const [laeuft, starten] = React.useTransition()
  const knopf = knopfFuerGruppe(gruppe)
  const bild = KATEGORIE_BILD[gruppe.kategorie]
  const Icon = bild.icon

  function beitreten() {
    starten(async () => {
      const antwort = await sicherAufrufen(() => gruppeBeitreten(gruppe.id))
      if (antwort?.meldung) onHinweis(antwort.meldung)
    })
  }

  return (
    <article aria-labelledby={`gruppe-${gruppe.id}`} className="grid overflow-hidden rounded-lg border border-border bg-background">
      {gruppe.bildAdresse ? (
        // Decorative: the group name stands right below. Signed address, so no next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={gruppe.bildAdresse} alt="" loading="lazy" className="h-28 w-full object-cover" />
      ) : (
        <div aria-hidden="true" className={cn("grid h-28 place-items-center", bild.flaeche)}>
          <Icon className={cn("size-10", bild.farbe)} strokeWidth={1.5} />
        </div>
      )}
      <div className="grid gap-3 p-4">
        <div>
          <h2 id={`gruppe-${gruppe.id}`} className="flex items-center gap-1.5 font-semibold">
            <span className="truncate">{gruppe.name}</span>
            {gruppe.sichtbarkeit === "privat" && (
              <>
                <Lock aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="sr-only">(privat)</span>
              </>
            )}
          </h2>
          <p className="text-xs text-muted-foreground">
            {KATEGORIE_NAMEN[gruppe.kategorie]} · {mitgliederText(gruppe.mitglieder)}
          </p>
          {gruppe.beschreibung && <p className="mt-2 line-clamp-2 text-sm">{gruppe.beschreibung}</p>}
        </div>
        {knopf === "oeffnen" ? (
          <Button asChild variant="contrast" size="sm" className="justify-self-start">
            <Link href={`/dashboard/gruppenchats/${gruppe.id}`}>Öffnen</Link>
          </Button>
        ) : knopf === "angefragt" ? (
          <Button type="button" variant="secondary" size="sm" disabled className="justify-self-start">
            Angefragt
          </Button>
        ) : (
          <Button type="button" size="sm" disabled={laeuft} onClick={beitreten} className="justify-self-start">
            {laeuft ? "Einen Moment …" : knopf === "beitreten" ? "Beitreten" : "Anfragen"}
          </Button>
        )}
      </div>
    </article>
  )
}
