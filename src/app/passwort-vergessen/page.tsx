import type { Metadata } from "next"
import { KontoRahmen } from "@/features/konto/konto-rahmen"
import { PasswortVergessenFormular } from "@/features/konto/passwort-vergessen-formular"

export const metadata: Metadata = { title: "Passwort vergessen – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return (
    <KontoRahmen titel="Passwort vergessen" intro="Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.">
      <PasswortVergessenFormular />
    </KontoRahmen>
  )
}
