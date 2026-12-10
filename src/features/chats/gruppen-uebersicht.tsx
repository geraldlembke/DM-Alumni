"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { feldKlassen } from "@/components/formular-teile"
import { LeerZustand } from "@/components/seitenmuster"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { gruppenFiltern, KATEGORIE_NAMEN, type GruppeKurz } from "./chats.rules"
import { KATEGORIEN, type GruppenFilter } from "./chats.schema"
import { GruppeErstellenDialog } from "./gruppe-erstellen-dialog"
import { GruppenKarte } from "./gruppen-karte"

const pille =
  "inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

// AC-17, AC-18: search, tab and category live in the address, so "back" and reload keep them.
export function GruppenUebersicht({ gruppen, filter }: { gruppen: GruppeKurz[]; filter: GruppenFilter }) {
  const router = useRouter()
  const pfad = usePathname()
  const [suche, setSuche] = React.useState(filter.q)
  const [hinweis, setHinweis] = React.useState<string | null>(null)

  function setze(neu: Partial<GruppenFilter>) {
    const werte = { ...filter, ...neu }
    const adresse = new URLSearchParams()
    if (werte.q) adresse.set("q", werte.q)
    if (werte.reiter !== "alle") adresse.set("reiter", werte.reiter)
    if (werte.kategorie !== "alle") adresse.set("kategorie", werte.kategorie)
    const suchteil = adresse.toString()
    router.replace(suchteil ? `${pfad}?${suchteil}` : pfad, { scroll: false })
  }

  const sichtbar = gruppenFiltern(gruppen, { ...filter, q: suche.trim() })

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
        <h1 className="display text-[clamp(48px,8vw,96px)]">Gruppenchats</h1>
        <GruppeErstellenDialog />
      </div>

      <div className="grid gap-4">
        <div className="relative max-w-md">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="gruppen-suche" className="sr-only">
            Gruppen suchen
          </label>
          <Input
            id="gruppen-suche"
            type="search"
            value={suche}
            placeholder="Gruppen suchen …"
            className={cn(feldKlassen, "pl-10")}
            onChange={(e) => setSuche(e.target.value)}
            onBlur={() => setze({ q: suche.trim() })}
            onKeyDown={(e) => e.key === "Enter" && setze({ q: suche.trim() })}
          />
        </div>

        <div role="tablist" aria-label="Welche Gruppen" className="flex gap-1.5">
          {(["alle", "meine"] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={filter.reiter === r}
              onClick={() => setze({ reiter: r })}
              className={cn(pille, filter.reiter === r ? "border-foreground bg-foreground text-background" : "border-border hover:bg-muted")}
            >
              {r === "alle" ? "Alle Gruppen" : "Meine Gruppen"}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Nach Kategorie filtern" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
          {(["alle", ...KATEGORIEN] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={filter.kategorie === k}
              onClick={() => setze({ kategorie: k })}
              className={cn(pille, filter.kategorie === k ? "border-primary bg-accent" : "border-border hover:bg-muted")}
            >
              {k === "alle" ? "Alle" : KATEGORIE_NAMEN[k]}
            </button>
          ))}
        </div>
      </div>

      {hinweis && (
        <p role="status" className="rounded-lg bg-muted p-4 text-sm text-foreground">
          {hinweis}
        </p>
      )}

      {sichtbar.length === 0 ? (
        gruppen.length === 0 ? (
          <LeerZustand text="Noch gibt es keine Gruppen. Mach den Anfang und erstell die erste." />
        ) : (
          <div className="grid justify-items-start gap-4 rounded-lg bg-muted p-6">
            <p>Keine Gruppe passt zu deiner Suche.</p>
            <Button
              type="button"
              onClick={() => {
                setSuche("")
                setze({ q: "", reiter: "alle", kategorie: "alle" })
              }}
            >
              Filter zurücksetzen
            </Button>
          </div>
        )
      ) : (
        <ul aria-label="Gruppen" className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sichtbar.map((g) => (
            <li key={g.id}>
              <GruppenKarte gruppe={g} onHinweis={setHinweis} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
