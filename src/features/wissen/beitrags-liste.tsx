"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { feldKlassen } from "@/components/formular-teile"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { ProfilAvatar } from "@/components/profil-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { Beitrag } from "./wissen.data"
import { beitraegeFiltern, datum, kurztext, THEMA_NAMEN } from "./wissen.rules"
import { THEMEN, type WissenFilter } from "./wissen.schema"

const SEITE = 12
const pille =
  "inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function autorName(b: Pick<Beitrag, "autor">) {
  return b.autor ? `${b.autor.vorname} ${b.autor.nachname}` : "Ehemaliges Mitglied"
}

// AC-1, AC-2, EC-3: all posts with search and topic chips; filters in the address.
export function BeitragsListe({ beitraege, filter }: { beitraege: Beitrag[]; filter: WissenFilter }) {
  const router = useRouter()
  const pfad = usePathname()
  const [suche, setSuche] = React.useState(filter.q)
  const [anzahl, setAnzahl] = React.useState(SEITE)
  const treffer = beitraegeFiltern(beitraege, { ...filter, q: suche.trim() })

  function setze(neu: Partial<WissenFilter>) {
    const werte = { ...filter, q: suche.trim(), ...neu }
    const adresse = new URLSearchParams()
    if (werte.q) adresse.set("q", werte.q)
    if (werte.thema !== "alle") adresse.set("thema", werte.thema)
    const teil = adresse.toString()
    router.replace(teil ? `${pfad}?${teil}` : pfad, { scroll: false })
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-4">
        <div className="relative max-w-md">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="wissen-suche" className="sr-only">
            Beiträge durchsuchen
          </label>
          <Input
            id="wissen-suche"
            type="search"
            value={suche}
            placeholder="Beiträge durchsuchen …"
            className={cn(feldKlassen, "pl-10")}
            onChange={(e) => setSuche(e.target.value)}
            onBlur={() => setze({ q: suche.trim() })}
            onKeyDown={(e) => e.key === "Enter" && setze({ q: suche.trim() })}
          />
        </div>
        <div role="group" aria-label="Nach Thema filtern" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
          {(["alle", ...THEMEN] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={filter.thema === t}
              onClick={() => setze({ thema: t })}
              className={cn(pille, filter.thema === t ? "border-primary bg-accent" : "border-border hover:bg-muted")}
            >
              {t === "alle" ? "Alle" : THEMA_NAMEN[t]}
            </button>
          ))}
        </div>
      </div>

      {beitraege.length === 0 ? (
        // EC-3
        <div className="grid justify-items-start gap-4 rounded-lg bg-muted p-6">
          <p>Noch keine Beiträge. Teil als Erste:r dein Wissen – eine Alumni-Story, einen Tipp, ein Tool.</p>
          <Button asChild>
            <Link href="/dashboard/beitraege/neu">
              Beitrag schreiben
              <PfeilPunkt />
            </Link>
          </Button>
        </div>
      ) : treffer.length === 0 ? (
        <div className="grid justify-items-start gap-4 rounded-lg bg-muted p-6">
          <p>Kein Beitrag passt zu deiner Suche.</p>
          <Button
            type="button"
            onClick={() => {
              setSuche("")
              router.replace(pfad, { scroll: false })
            }}
          >
            Filter zurücksetzen
          </Button>
        </div>
      ) : (
        <>
          <ul aria-label="Beiträge" className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
            {treffer.slice(0, anzahl).map((b) => (
              <li key={b.id}>
                <article className="relative grid h-full content-start gap-3 overflow-hidden rounded-lg border border-border bg-background p-5 transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
                  {/* AC-15: the first image of the post as its cover. */}
                  {b.titelbild && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.titelbild} alt="" loading="lazy" className="-mx-5 -mt-5 mb-1 h-44 w-[calc(100%+2.5rem)] max-w-none object-cover" />
                  )}
                  <Badge variant="neu" className="justify-self-start border-accent bg-accent text-accent-foreground">
                    {THEMA_NAMEN[b.thema]}
                  </Badge>
                  <h2 className="text-lg font-semibold leading-snug">
                    <Link href={`/dashboard/beitraege/${b.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                      {b.titel}
                    </Link>
                  </h2>
                  <p className="text-sm text-muted-foreground">{kurztext(b.text)}</p>
                  <p className="mt-auto flex items-center gap-2 text-xs text-muted-foreground">
                    <ProfilAvatar
                      fotoAdresse={b.autor?.fotoAdresse ?? null}
                      initialen={b.autor ? `${b.autor.vorname.charAt(0)}${b.autor.nachname.charAt(0)}` : "?"}
                      name=""
                      className="size-7"
                    />
                    <span className="font-medium text-foreground">{autorName(b)}</span>·<time dateTime={b.erstelltAm}>{datum(b.erstelltAm)}</time>
                  </p>
                </article>
              </li>
            ))}
          </ul>
          {treffer.length > anzahl && (
            <Button type="button" variant="outline" className="justify-self-center" onClick={() => setAnzahl((a) => a + SEITE)}>
              Weitere anzeigen ({treffer.length - anzahl} übrig)
            </Button>
          )}
        </>
      )}
      <p className="sr-only" aria-live="polite">
        {treffer.length} Beiträge gefunden
      </p>
    </div>
  )
}
