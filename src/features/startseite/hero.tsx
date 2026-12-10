import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { HeroVideo } from "./hero-video"
import { hero } from "./startseite.content"

export function Hero() {
  return (
    <section aria-labelledby="hero-titel" className="mx-auto max-w-[1240px] px-4 pt-6 md:pt-10">
      <h1 id="hero-titel" className="pb-4 pt-8 md:pt-10">
        <span className="sr-only">{hero.titel}</span>
        <span aria-hidden="true" className="display flex flex-wrap items-baseline gap-x-[0.12em] text-[clamp(52px,13vw,200px)]">
          {hero.anzeige}
          <span className="text-[0.5em]">→</span>
        </span>
      </h1>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:items-end">
        <div>
          <p className="max-w-[40ch] text-[17px] leading-relaxed">{hero.text}</p>
          <Button asChild className="mt-6">
            <Link href="/registrieren">
              Profil anlegen
              <PfeilPunkt />
            </Link>
          </Button>
        </div>
        <HeroVideo beschreibung={hero.videoBeschreibung} className="max-h-[340px] min-h-[200px]" />
      </div>
    </section>
  )
}
