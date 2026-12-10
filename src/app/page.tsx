import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { DabeiSein } from "@/features/startseite/dabei-sein"
import { Faq } from "@/features/startseite/faq"
import { Hero } from "@/features/startseite/hero"
import { SoGehts } from "@/features/startseite/so-gehts"
import { WasDichErwartet } from "@/features/startseite/was-dich-erwartet"

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="inhalt">
        <Hero />
        <WasDichErwartet />
        <SoGehts />
        <Faq />
        <DabeiSein />
      </main>
      <SiteFooter />
    </>
  )
}
