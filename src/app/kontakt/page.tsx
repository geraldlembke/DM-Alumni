import type { Metadata } from "next"
import { Kontakt } from "@/features/rechtliches/kontakt"

export const metadata: Metadata = { title: "Kontakt – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return <Kontakt />
}
