import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Seitenkopf } from "@/components/seitenmuster"
import { Button } from "@/components/ui/button"
import { BeitragsListe } from "@/features/wissen/beitrags-liste"
import { alleBeitraege } from "@/features/wissen/wissen.data"
import { wissenFilter } from "@/features/wissen/wissen.schema"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Beiträge – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-9 AC-1, AC-2, AC-8, AC-22: all posts for members; search and topic come from the address.
// Header, sidebar and footer come from the dashboard layout (PROJ-3 AC-16).
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!(await angemeldeterNutzer())) redirect("/anmelden?weiter=%2Fdashboard%2Fbeitraege")
  const suche = await searchParams
  const filter = wissenFilter.parse({ q: suche.q ?? "", thema: suche.thema })
  return (
    <div className="grid gap-2">
      <Seitenkopf
        titel="Beiträge"
        untertitel="Alumni-Stories, Tipps und Erfahrungen aus Studium und Beruf."
        aktion={
          <Button asChild>
            <Link href="/dashboard/beitraege/neu">
              Beitrag schreiben
              <PfeilPunkt />
            </Link>
          </Button>
        }
      />
      <BeitragsListe beitraege={await alleBeitraege()} filter={filter} />
    </div>
  )
}
