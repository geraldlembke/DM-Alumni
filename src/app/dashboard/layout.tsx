import { redirect } from "next/navigation"
import { DashboardSeitenleiste } from "@/components/dashboard-seitenleiste"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { zaehleUngelesen } from "@/features/chats/chats.data"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

// The dashboard area (PROJ-3 AC-11, AC-12): header and sidebar stay, only the content on the right changes.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // The proxy already guards these pages; checking again here keeps them safe on their own.
  if (!(await angemeldeterNutzer())) redirect("/anmelden?weiter=%2Fdashboard")

  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-x-10 px-4 pb-24 pt-6 md:grid-cols-[230px_minmax(0,1fr)] md:pt-12">
        <DashboardSeitenleiste ungelesen={await zaehleUngelesen()} />
        <main id="inhalt" className="min-w-0">
          {children}
        </main>
      </div>
      <SiteFooter />
    </>
  )
}
