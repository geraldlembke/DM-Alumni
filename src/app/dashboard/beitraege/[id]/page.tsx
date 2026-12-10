import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { BeitragAnsicht } from "@/features/wissen/beitrag-ansicht"
import { beitrag } from "@/features/wissen/wissen.data"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Beitrag – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-9 AC-3, AC-8: one post for members.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect(`/anmelden?weiter=${encodeURIComponent(`/dashboard/beitraege/${id}`)}`)
  const gefunden = await beitrag(id)
  if (!gefunden) notFound()
  return <BeitragAnsicht beitrag={gefunden} ichId={nutzer.id} />
}
