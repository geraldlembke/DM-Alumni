import type { Metadata } from "next"
import { KontoRahmen } from "@/features/konto/konto-rahmen"
import { RegistrierungsFormular } from "@/features/konto/registrierungs-formular"

export const metadata: Metadata = { title: "Registrieren – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return (
    <KontoRahmen titel="Registrieren" intro="Für Studis und Alumni der Digitalen Medien an der DHBW Mannheim. Kostenlos.">
      <RegistrierungsFormular />
    </KontoRahmen>
  )
}
