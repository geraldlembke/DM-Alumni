import type { Metadata } from "next"
import { gruppenUebersicht } from "@/features/chats/chats.data"
import { gruppenFilter } from "@/features/chats/chats.schema"
import { GruppenUebersicht } from "@/features/chats/gruppen-uebersicht"

export const metadata: Metadata = { title: "Gruppenchats – Alumni-Netzwerk DHBW Mannheim" }

// AC-17, AC-18: all groups; search and filters come from the address.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const suche = await searchParams
  const filter = gruppenFilter.parse({ q: suche.q ?? "", reiter: suche.reiter, kategorie: suche.kategorie })
  return <GruppenUebersicht gruppen={await gruppenUebersicht()} filter={filter} />
}
