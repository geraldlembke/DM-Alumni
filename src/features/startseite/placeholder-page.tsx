import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"

export function PlaceholderPage({ titel }: { titel: string }) {
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto max-w-[1240px] px-4 pb-24 pt-12">
        <h1 className="display text-[clamp(56px,12vw,160px)]">{titel}</h1>
        <p className="mt-6 text-[17px]">Diese Seite folgt in Kürze.</p>
        <Button asChild className="mt-8">
          <Link href="/">
            Zurück zur Startseite
            <PfeilPunkt />
          </Link>
        </Button>
      </main>
      <SiteFooter />
    </>
  )
}
