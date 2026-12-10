import type * as React from "react"
import Link from "next/link"
import { MessageCircle, Newspaper, Users, type LucideIcon } from "lucide-react"
import { kachelVariants } from "@/components/kachel"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { cn } from "@/lib/utils"
import type { Bereich } from "./dashboard.rules"

// AC-17: the three main areas as large tiles, each one link as a whole. Grey · red · white, as the
// design guide's tile rhythm asks (no colour twice in a row, no black surfaces).
const KACHELN: { bereich: Bereich; titel: string; satz: string; href: string; icon: LucideIcon; ton: string }[] = [
  {
    bereich: "mitglieder",
    titel: "Mitglieder",
    satz: "Finde Studis und Alumni aus MMK und MPG.",
    href: "/dashboard/mitglieder",
    icon: Users,
    ton: cn(kachelVariants({ ton: "grau" }), "hover:bg-muted-hover"),
  },
  {
    bereich: "chats",
    titel: "Chats",
    satz: "Schreib Mitgliedern direkt oder in Gruppen.",
    href: "/dashboard/chats",
    icon: MessageCircle,
    ton: cn(kachelVariants({ ton: "rot" }), "hover:bg-primary-hover [&_.pfeil-punkt]:bg-background [&_.pfeil-punkt]:text-primary"),
  },
  {
    bereich: "beitraege",
    titel: "Beiträge",
    satz: "Lies Alumni-Stories und teil dein Wissen.",
    href: "/dashboard/beitraege",
    icon: Newspaper,
    ton: cn(kachelVariants({ ton: "weiss" }), "hover:bg-muted"),
  },
]

/** `zahlen`: the number line of each tile, loaded on its own (AC-18); null leaves the line out. */
export function EinstiegsKacheln({ zahlen }: { zahlen: Record<Bereich, React.ReactNode> }) {
  return (
    <section aria-labelledby="bereiche-titel">
      <h2 id="bereiche-titel" className="sr-only">
        Deine Bereiche
      </h2>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2.5 sm:grid-cols-3">
        {KACHELN.map(({ bereich, titel, satz, href, icon: Icon, ton }) => (
          <li key={bereich}>
            <Link
              href={href}
              aria-labelledby={`kachel-${bereich}-titel`}
              aria-describedby={zahlen[bereich] == null ? `kachel-${bereich}-satz` : `kachel-${bereich}-satz kachel-${bereich}-zahl`}
              className={cn(
                ton,
                "flex h-full min-h-[180px] flex-col gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-[3px]"
              )}
            >
              <span className="grid size-11 place-items-center rounded-full bg-background/80 text-foreground">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="grid gap-1.5">
                <span id={`kachel-${bereich}-titel`} className="text-2xl font-normal uppercase leading-[1.05]">
                  {titel}
                </span>
                <span id={`kachel-${bereich}-satz`} className="text-sm">
                  {satz}
                </span>
              </span>
              <span className="mt-auto flex items-center justify-between gap-3">
                <span id={`kachel-${bereich}-zahl`} className="text-sm font-semibold">
                  {zahlen[bereich]}
                </span>
                <PfeilPunkt />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
