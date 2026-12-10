import type { Metadata } from "next"
import { alleMitglieder } from "@/features/mitglieder/mitglieder.data"
import { verzeichnisFilter } from "@/features/mitglieder/mitglieder.schema"
import { MitgliederVerzeichnis } from "@/features/mitglieder/mitglieder-verzeichnis"

export const metadata: Metadata = { title: "Mitgliederverzeichnis – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-6: list and map of all complete member profiles; filters come from the address.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const suche = await searchParams
  const filter = verzeichnisFilter.parse({ q: suche.q ?? "", studiengang: suche.studiengang, stadt: suche.stadt ?? "", region: suche.region ?? "", jahrgang: suche.jahrgang ?? "" })
  const { mitglieder, ichId } = await alleMitglieder()
  return <MitgliederVerzeichnis mitglieder={mitglieder} ichId={ichId ?? ""} filter={filter} />
}
