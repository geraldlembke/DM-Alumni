import type { Metadata } from "next"
import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Seitenkopf } from "@/components/seitenmuster"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Seite nicht gefunden – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-3 BUG-1: unknown addresses and notFound() (deleted chat or post) end here – in German, inside
// the header and footer, with one way back to the start page (AC-1, AC-8, AC-10, heuristics 3 and 9).
export default function NichtGefunden() {
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto w-full max-w-[1240px] px-4 pb-24">
        <Seitenkopf
          titel="Seite nicht gefunden"
          untertitel="Diese Seite gibt es nicht oder nicht mehr. Vielleicht wurde der Chat oder Beitrag gelöscht, oder der Link hat einen Tippfehler."
        />
        <Button asChild>
          <Link href="/">
            Zur Startseite
            <PfeilPunkt />
          </Link>
        </Button>
      </main>
      <SiteFooter />
    </>
  )
}
