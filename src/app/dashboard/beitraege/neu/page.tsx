import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { LeerZustand, Seitenkopf } from "@/components/seitenmuster"
import { eigenesProfil } from "@/features/profil/profil.data"
import { istVollstaendig } from "@/features/profil/profil.rules"
import { BeitragFormular } from "@/features/wissen/beitrag-formular"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Beitrag schreiben – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-9 AC-4, AC-11: members with a complete profile write; everybody else is sent to the profile first.
export default async function Page() {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect("/anmelden?weiter=%2Fdashboard%2Fbeitraege%2Fneu")
  const profil = await eigenesProfil(nutzer.id)
  return (
    <div className="grid max-w-[880px] gap-6">
      <Seitenkopf titel="Beitrag schreiben" />
      {profil && istVollstaendig(profil) ? (
        <BeitragFormular />
      ) : (
        <LeerZustand
          text="Leg zuerst dein Profil an (Name, Studiengang, Jahrgang) – dann können andere sehen, wer den Beitrag geschrieben hat."
          aktion={{ label: "Profil anlegen", href: "/profil/bearbeiten" }}
        />
      )}
    </div>
  )
}
