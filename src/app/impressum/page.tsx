import type { Metadata } from "next"
import { Impressum } from "@/features/rechtliches/impressum"

export const metadata: Metadata = { title: "Impressum – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return <Impressum />
}
