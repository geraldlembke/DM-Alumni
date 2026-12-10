import * as React from "react"
import Link from "next/link"
import { Kachel } from "@/components/kachel"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { LadeZustand, Seitenkopf } from "@/components/seitenmuster"
import { Button } from "@/components/ui/button"
import { neuesteBeitraege } from "@/features/wissen/wissen.data"
import { BeitragsVorschau } from "./beitrags-vorschau"
import { BereichFehlergrenze } from "./bereich-fehlergrenze"
import { kachelZahl, type ProfilUebersicht } from "./dashboard.data"
import { begruessung, zahlzeile, type Bereich } from "./dashboard.rules"
import { EinstiegsKacheln } from "./einstiegs-kacheln"

// The overview after login (AC-1, AC-9), inside the dashboard area of PROJ-3.
export function DashboardSeite({ profil }: { profil: ProfilUebersicht }) {
  return (
    <div className="grid gap-8">
      <Seitenkopf
        titel={begruessung(profil.vorname)}
        untertitel="Schön, dass du da bist. Hier findest du Mitglieder, Chats und Beiträge."
        untertitelBreit
      />

      {/* AC-17, AC-18: the tiles are links right away; only each number loads on its own. */}
      <EinstiegsKacheln
        zahlen={{
          mitglieder: <KachelZahl bereich="mitglieder" />,
          chats: <KachelZahl bereich="chats" />,
          beitraege: <KachelZahl bereich="beitraege" />,
        }}
      />

      {!profil.vollstaendig && (
        // AC-6: a reminder, not an error – grey, not red.
        <Kachel ton="grau" className="grid justify-items-start gap-4 md:flex md:items-center md:justify-between">
          <p className="max-w-[60ch]">
            Dein Profil ist noch nicht vollständig. Andere finden dich leichter, wenn Name, Studiengang und Jahrgang
            drinstehen.
          </p>
          <Button asChild>
            <Link href="/profil">
              Profil vervollständigen
              <PfeilPunkt />
            </Link>
          </Button>
        </Kachel>
      )}

      {/* AC-19: no chat preview – the Chats tile leads there. */}
      {/* AC-16: the newest posts, loading and failing on their own. */}
      <BereichFehlergrenze>
        <React.Suspense fallback={<LadeZustand zeilen={3} beschriftung="Beiträge werden geladen …" />}>
          <BeitragsVorschauLaden />
        </React.Suspense>
      </BereichFehlergrenze>
    </div>
  )
}

function KachelZahl({ bereich }: { bereich: Bereich }) {
  return (
    <React.Suspense fallback={<span aria-hidden="true" className="block h-4 w-28 animate-pulse rounded-full bg-current opacity-20" />}>
      <KachelZahlLaden bereich={bereich} />
    </React.Suspense>
  )
}

export async function KachelZahlLaden({ bereich }: { bereich: Bereich }) {
  const zahl = await kachelZahl(bereich)
  return zahl === null ? null : <>{zahlzeile(bereich, zahl)}</>
}

export async function BeitragsVorschauLaden() {
  return <BeitragsVorschau beitraege={await neuesteBeitraege(3)} />
}
