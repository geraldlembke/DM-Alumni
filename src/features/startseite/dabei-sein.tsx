import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { Kachel } from "@/components/kachel"
import { dabeiSein } from "./startseite.content"

// Closing call to action. No e-mail form here: sign-up and its data stay entirely in PROJ-2.
export function DabeiSein() {
  return (
    <section aria-labelledby="dabei-titel" className="mx-auto max-w-[1240px] px-4 pb-20 md:pb-24">
      <Kachel ton="rot" className="p-6 md:p-11">
        <h2 id="dabei-titel" className="display text-[clamp(64px,10vw,140px)]">{dabeiSein.titel}</h2>
        <Button asChild variant="contrast" className="mt-8">
          <Link href="/registrieren">
            Registrieren
            <PfeilPunkt />
          </Link>
        </Button>
      </Kachel>
    </section>
  )
}
