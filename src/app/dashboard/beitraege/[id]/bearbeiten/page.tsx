import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { Seitenkopf } from "@/components/seitenmuster"
import { BeitragFormular } from "@/features/wissen/beitrag-formular"
import { beitrag } from "@/features/wissen/wissen.data"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Beitrag bearbeiten – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-9 AC-6, AC-7: only the author gets the form; the server action and the row rule check again.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect(`/anmelden?weiter=${encodeURIComponent(`/dashboard/beitraege/${id}/bearbeiten`)}`)
  const gefunden = await beitrag(id)
  if (!gefunden) notFound()
  if (gefunden.autorId !== nutzer.id) redirect(`/dashboard/beitraege/${id}`)
  return (
    <div className="grid max-w-[880px] gap-6">
      <Seitenkopf titel="Beitrag bearbeiten" />
      <BeitragFormular beitrag={{ id: gefunden.id, titel: gefunden.titel, thema: gefunden.thema, text: gefunden.text, inhalt: gefunden.inhalt }} />
    </div>
  )
}
