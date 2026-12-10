import type { Metadata } from "next"
import { AnmeldeFormular } from "@/features/konto/anmelde-formular"
import { KontoRahmen } from "@/features/konto/konto-rahmen"

export const metadata: Metadata = { title: "Anmelden – Alumni-Netzwerk DHBW Mannheim" }

export default async function Page({ searchParams }: { searchParams: Promise<{ weiter?: string }> }) {
  const { weiter } = await searchParams
  return (
    <KontoRahmen titel="Anmelden" intro="Schön, dass du wieder da bist.">
      <AnmeldeFormular weiter={typeof weiter === "string" ? weiter : undefined} />
    </KontoRahmen>
  )
}
