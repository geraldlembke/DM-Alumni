"use client"

import { cn } from "@/lib/utils"
import { DEUTSCHLAND_PFAD, KARTE } from "./deutschland-umriss.rules"
import { kreisGroesse, leereKarteText, ohneKarteText, type OhneKarte, type StadtPunkt } from "./mitglieder.rules"

// AC-5, AC-13, AC-14, EC-1, EC-2: a fixed map of Germany (no zoom, no outside service) with one
// circle per metropolitan area. Circles are real buttons, so keyboard and screen reader can use them.

function bezeichnung(p: StadtPunkt) {
  return p.staedte.length > 1 ? `${p.stadt} und Umgebung` : p.stadt
}
export function DeutschlandKarte({
  punkte,
  ohneKarte,
  ausgewaehlt,
  onAuswahl,
}: {
  punkte: StadtPunkt[]
  ohneKarte: OhneKarte
  ausgewaehlt: string | null
  onAuswahl: (stadt: string | null) => void
}) {
  const groesste = Math.max(1, ...punkte.map((p) => p.anzahl))

  return (
    <section aria-labelledby="karte-titel" className="grid content-start gap-3 rounded-lg bg-muted p-4">
      <h2 id="karte-titel" className="text-xs font-semibold uppercase tracking-wide">
        Wo unsere Mitglieder sind
      </h2>
      {punkte.length === 0 ? (
        <p className="rounded-lg bg-background p-4 text-sm">
          {leereKarteText(ohneKarte)}
        </p>
      ) : (
        <div className="relative mx-auto w-full max-w-[460px]" style={{ aspectRatio: `${KARTE.breite} / ${KARTE.hoehe}` }}>
          <svg viewBox={`0 0 ${KARTE.breite} ${KARTE.hoehe}`} className="absolute inset-0 size-full" aria-hidden="true">
            <path d={DEUTSCHLAND_PFAD} className="fill-background stroke-grau" strokeWidth={1.5} strokeLinejoin="round" />
          </svg>
          <ul aria-label="Städte mit Mitgliedern">
            {punkte.map((p) => {
              const groesse = kreisGroesse(p.anzahl, groesste)
              const aktiv = ausgewaehlt === p.stadt
              return (
                <li key={p.stadt}>
                  <button
                    type="button"
                    aria-pressed={aktiv}
                    aria-label={`${bezeichnung(p)}, ${p.anzahl} ${p.anzahl === 1 ? "Mitglied" : "Mitglieder"}`}
                    title={p.staedte.join(", ")}
                    onClick={() => onAuswahl(aktiv ? null : p.stadt)}
                    className={cn(
                      "absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-[11px] font-bold text-white shadow-sm transition-transform hover:z-10 hover:scale-110 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2",
                      aktiv ? "z-10 bg-foreground" : "bg-primary"
                    )}
                    style={{
                      left: `${(p.x / KARTE.breite) * 100}%`,
                      top: `${(p.y / KARTE.hoehe) * 100}%`,
                      width: groesse,
                      height: groesse,
                    }}
                  >
                    {p.anzahl}
                  </button>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -translate-y-1/2 whitespace-nowrap text-[11px] font-medium text-foreground"
                    style={{
                      left: `calc(${(p.x / KARTE.breite) * 100}% + ${groesse / 2 + 3}px)`,
                      top: `${(p.y / KARTE.hoehe) * 100}%`,
                    }}
                  >
                    {p.stadt}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
      {punkte.length > 0 && ohneKarteText(ohneKarte) && <p className="text-xs text-muted-foreground">{ohneKarteText(ohneKarte)}</p>}
    </section>
  )
}
