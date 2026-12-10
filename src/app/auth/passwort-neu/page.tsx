import type { Metadata } from "next"
import { KontoRahmen } from "@/features/konto/konto-rahmen"
import { NeuesPasswortFormular } from "@/features/konto/neues-passwort-formular"

export const metadata: Metadata = { title: "Neues Passwort – Alumni-Netzwerk DHBW Mannheim", robots: { index: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams
  return (
    <KontoRahmen titel="Neues Passwort" intro="Danach wirst du auf allen anderen Geräten abgemeldet.">
      <NeuesPasswortFormular tokenHash={typeof token_hash === "string" ? token_hash : undefined} />
    </KontoRahmen>
  )
}
