import type { Metadata } from "next"
import { BestaetigenSeite } from "@/features/konto/bestaetigen-seite"
import { KontoRahmen } from "@/features/konto/konto-rahmen"

export const metadata: Metadata = { title: "E-Mail bestätigen – Alumni-Netzwerk DHBW Mannheim", robots: { index: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams
  return (
    <KontoRahmen titel="Bestätigen">
      <BestaetigenSeite tokenHash={typeof token_hash === "string" ? token_hash : undefined} />
    </KontoRahmen>
  )
}
