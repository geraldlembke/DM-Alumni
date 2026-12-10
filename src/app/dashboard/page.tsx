import type { Metadata } from "next"
import { profilUebersicht } from "@/features/dashboard/dashboard.data"
import { DashboardSeite } from "@/features/dashboard/dashboard-seite"

export const metadata: Metadata = { title: "Dashboard – Alumni-Netzwerk DHBW Mannheim" }

// Header, sidebar, footer and the login check come from the dashboard layout (PROJ-3).
export default async function Page() {
  const profil = await profilUebersicht()
  return <DashboardSeite profil={profil} />
}
