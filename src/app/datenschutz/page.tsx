import type { Metadata } from "next"
import { Datenschutz } from "@/features/rechtliches/datenschutz"

export const metadata: Metadata = { title: "Datenschutz – Alumni-Netzwerk DHBW Mannheim" }

export default function Page() {
  return <Datenschutz />
}
